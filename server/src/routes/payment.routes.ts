import { randomBytes } from "node:crypto";
import express, { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { Transaction } from "../models/Transaction.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError, isDuplicate } from "../utils/http.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";

const gatewayBase = () =>
  process.env.SSLC_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

interface Validation {
  status: string;
  tran_id: string;
  amount: string;
  currency_type: string;
  card_type?: string;
}

// ask SSLCommerz directly whether this payment is real
async function validatePayment(valId: string): Promise<Validation | null> {
  try {
    const url = new URL(
      `${gatewayBase()}/validator/api/validationserverAPI.php`,
    );
    url.search = new URLSearchParams({
      val_id: valId,
      store_id: process.env.SSLC_STORE_ID!,
      store_passwd: process.env.SSLC_STORE_PASSWORD!,
      format: "json",
    }).toString();
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as Validation;
  } catch {
    return null;
  }
}

type FinalizeResult = { ok: boolean; requestId?: string };

// safe to call many times for the same payment (success page, IPN, refresh)
async function finalizePayment(
  tranId: string,
  valId: string,
): Promise<FinalizeResult> {
  const txn = await Transaction.findOne({ transactionId: tranId });
  if (!txn) return { ok: false };
  const requestId = String(txn.request);

  if (txn.status === "PAID") return { ok: true, requestId };

  const data = await validatePayment(valId);
  const valid =
    data &&
    (data.status === "VALID" || data.status === "VALIDATED") &&
    data.tran_id === tranId &&
    data.currency_type === "BDT" &&
    Math.abs(Number(data.amount) - txn.amount) < 0.01;
  if (!valid) return { ok: false, requestId };

  try {
    const paidFilter: Record<string, unknown> = {
      _id: txn._id,
      status: { $in: ["PENDING", "FAILED"] },
    };
    const paid = await Transaction.findOneAndUpdate(
      paidFilter,
      {
        $set: {
          status: "PAID",
          valId,
          method: data.card_type,
          paidAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
    if (!paid) return { ok: true, requestId }; // another callback already processed it
  } catch (error) {
    // this request already has a successful payment, never create a second one
    if (isDuplicate(error)) return { ok: false, requestId };
    throw error;
  }

  const requestFilter: Record<string, unknown> = {
    _id: txn.request,
    status: "AWAITING_PAYMENT",
  };
  const request = await CollectionRequest.findOneAndUpdate(
    requestFilter,
    { $set: { status: "PAID", paymentStatus: "PAID" } },
    { returnDocument: "after" },
  );

  if (request) {
    notifyUser(
      request.customerId,
      "Payment completed",
      `Payment of ৳${txn.amount} for ${request.requestNumber} was successful.`,
      `/dashboard/requests/${request._id}`,
    );
    if (request.operatorId) {
      notifyUser(
        request.operatorId,
        "Payment received",
        `Request ${request.requestNumber} is paid. You can record the recycling now.`,
        `/operator/requests/${request._id}`,
      );
    }
    notifyAdmins(
      "Payment received",
      `${request.customerName} paid ৳${txn.amount} for ${request.requestNumber}.`,
      "/admin/requests",
    );
  }

  return { ok: true, requestId };
}

// failed or cancelled attempts never mark the request as paid
async function markUnsuccessful(
  tranId: string | undefined,
  paymentStatus: "FAILED" | "UNPAID",
): Promise<string | undefined> {
  if (!tranId) return undefined;

  const pendingFilter: Record<string, unknown> = {
    transactionId: tranId,
    status: "PENDING",
  };
  const updated = await Transaction.findOneAndUpdate(
    pendingFilter,
    { $set: { status: "FAILED" } },
    { returnDocument: "after" },
  );
  const found =
    updated ?? (await Transaction.findOne({ transactionId: tranId }));
  if (!found) return undefined;

  if (updated) {
    const requestFilter: Record<string, unknown> = {
      _id: found.request,
      status: "AWAITING_PAYMENT",
      paymentStatus: { $ne: "PAID" },
    };
    await CollectionRequest.updateOne(requestFilter, {
      $set: { paymentStatus },
    });
  }
  return String(found.request);
}

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const resultUrl = (requestId: string | undefined, result: string) =>
  requestId
    ? `${clientUrl()}/dashboard/requests/${requestId}?payment=${result}`
    : `${clientUrl()}/dashboard/requests`;

export const paymentRouter = Router();

/* ---------- Gateway callbacks (called by SSLCommerz, no login) ---------- */
paymentRouter.use("/callback", express.urlencoded({ extended: false }));

paymentRouter.post("/callback/success", async (req, res) => {
  const { tran_id, val_id } = (req.body ?? {}) as Record<
    string,
    string | undefined
  >;
  const result: FinalizeResult =
    tran_id && val_id ? await finalizePayment(tran_id, val_id) : { ok: false };
  res.redirect(resultUrl(result.requestId, result.ok ? "success" : "failed"));
});

paymentRouter.post("/callback/fail", async (req, res) => {
  const requestId = await markUnsuccessful(req.body?.tran_id, "FAILED");
  res.redirect(resultUrl(requestId, "failed"));
});

paymentRouter.post("/callback/cancel", async (req, res) => {
  const requestId = await markUnsuccessful(req.body?.tran_id, "UNPAID");
  res.redirect(resultUrl(requestId, "cancelled"));
});

// server to server notification, also verified before anything is saved
paymentRouter.post("/callback/ipn", async (req, res) => {
  const { tran_id, val_id, status } = (req.body ?? {}) as Record<
    string,
    string | undefined
  >;
  if (tran_id && val_id && (status === "VALID" || status === "VALIDATED")) {
    await finalizePayment(tran_id, val_id);
  }
  res.sendStatus(200);
});

/* ---------- Customer routes ---------- */
paymentRouter.use(verifyToken, requireRole("customer"));

const initSchema = z.object({
  requestId: z.string().refine((v) => isValidObjectId(v), "Invalid request"),
});

paymentRouter.post("/init", async (req, res) => {
  const parsed = initSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const request = await CollectionRequest.findOne({
    _id: parsed.data.requestId,
    customerId: req.user!.id,
  });
  if (!request)
    return res
      .status(404)
      .json({ success: false, message: "Request not found" });

  if (request.status !== "AWAITING_PAYMENT" || request.finalFee == null) {
    return res
      .status(400)
      .json({
        success: false,
        message: "This request is not ready for payment",
      });
  }
  const alreadyPaid =
    request.paymentStatus === "PAID" ||
    (await Transaction.exists({ request: request._id, status: "PAID" }));
  if (alreadyPaid) {
    return res
      .status(400)
      .json({ success: false, message: "This request is already paid" });
  }

  // an older unfinished attempt is replaced by the new one
  await Transaction.updateMany(
    { request: request._id, status: "PENDING" },
    { $set: { status: "FAILED" } },
  );

  const transactionId = `TXN-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const txn = await Transaction.create({
    transactionId,
    request: request._id,
    requestNumber: request.requestNumber,
    customerId: request.customerId,
    amount: request.finalFee,
    status: "PENDING",
  });
  await CollectionRequest.updateOne(
    { _id: request._id },
    { $set: { paymentStatus: "PENDING" } },
  );

  const serverUrl = process.env.SERVER_URL || "http://localhost:5000";
  const form = new URLSearchParams({
    store_id: process.env.SSLC_STORE_ID!,
    store_passwd: process.env.SSLC_STORE_PASSWORD!,
    total_amount: request.finalFee.toFixed(2),
    currency: "BDT",
    tran_id: transactionId,
    success_url: `${serverUrl}/api/payments/callback/success`,
    fail_url: `${serverUrl}/api/payments/callback/fail`,
    cancel_url: `${serverUrl}/api/payments/callback/cancel`,
    ipn_url: `${serverUrl}/api/payments/callback/ipn`,
    product_name: `Waste collection ${request.requestNumber}`,
    product_category: "Service",
    product_profile: "non-physical-goods",
    cus_name: request.customerName,
    cus_email: request.customerEmail,
    cus_add1: request.address,
    cus_city: "Bangladesh",
    cus_country: "Bangladesh",
    cus_phone: request.customerPhone || "01700000000",
    shipping_method: "NO",
    num_of_item: "1",
  });

  let gateway: {
    status?: string;
    GatewayPageURL?: string;
    failedreason?: string;
  } | null = null;
  try {
    const response = await fetch(`${gatewayBase()}/gwprocess/v4/api.php`, {
      method: "POST",
      body: form,
    });
    gateway = await response.json();
  } catch {
    gateway = null;
  }

  if (!gateway || gateway.status !== "SUCCESS" || !gateway.GatewayPageURL) {
    txn.status = "FAILED";
    await txn.save();
    await CollectionRequest.updateOne(
      { _id: request._id },
      { $set: { paymentStatus: "FAILED" } },
    );
    return res.status(502).json({
      success: false,
      message:
        gateway?.failedreason ||
        "Could not start the payment. Please try again.",
    });
  }

  res.json({ success: true, url: gateway.GatewayPageURL });
});

/* ---------- Payment history ---------- */
paymentRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");

  const filter: Record<string, unknown> = { customerId: req.user!.id };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ transactionId: regex }, { requestNumber: regex }];
  }
  if (["PENDING", "PAID", "FAILED"].includes(status)) filter.status = status;

  const [data, total] = await Promise.all([
    Transaction.find(filter)
      .select(
        "transactionId requestNumber request amount method status valId paidAt createdAt",
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});
