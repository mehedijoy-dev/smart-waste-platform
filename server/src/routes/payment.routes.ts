import { randomBytes } from "node:crypto";
import express, { Router } from "express";
import { isValidObjectId } from "mongoose";
import Stripe from "stripe";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { Transaction } from "../models/Transaction.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError, isDuplicate } from "../utils/http.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

const clientUrl = () =>
  (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/+$/, "");

const resultUrl = (
  requestId: string | undefined,
  result: string,
  sessionId?: string,
) => {
  const base = requestId
    ? `${clientUrl()}/dashboard/requests/${requestId}`
    : `${clientUrl()}/dashboard/requests`;
  const params = new URLSearchParams({ payment: result });
  if (sessionId) params.set("session_id", sessionId);
  return `${base}?${params.toString()}`;
};

type FinalizeResult = { ok: boolean; requestId?: string };

async function finalizeStripeSession(
  session: Stripe.Checkout.Session,
): Promise<FinalizeResult> {
  const tranId = session.metadata?.transactionId || session.client_reference_id;
  if (!tranId) return { ok: false };

  const txn = await Transaction.findOne({ transactionId: tranId });
  if (!txn) return { ok: false };
  const requestId = String(txn.request);

  if (txn.status === "PAID") return { ok: true, requestId };
  if (session.payment_status !== "paid") return { ok: false, requestId };

  const paidAmountBdt =
    typeof session.amount_total === "number"
      ? session.amount_total / 100
      : txn.amount;
  if (
    session.currency !== "bdt" ||
    Math.abs(paidAmountBdt - txn.amount) > 0.05
  ) {
    return { ok: false, requestId };
  }

  try {
    const paid = await Transaction.findOneAndUpdate(
      { _id: txn._id, status: { $in: ["PENDING", "FAILED"] } },
      {
        $set: {
          status: "PAID",
          valId: session.id,
          method: session.payment_method_types?.[0] || "card",
          paidAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
    if (!paid) return { ok: true, requestId };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, requestId };
    throw error;
  }

  const request = await CollectionRequest.findOneAndUpdate(
    { _id: txn.request, status: "AWAITING_PAYMENT" },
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

export const paymentRouter = Router();

/* ---------- Stripe Webhook (raw body required) ---------- */
paymentRouter.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secret || typeof sig !== "string") {
      return res.status(400).send("Missing webhook signature/secret");
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch {
      return res.status(400).send("Invalid signature");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      await finalizeStripeSession(session);
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const tranId =
        session.metadata?.transactionId || session.client_reference_id;
      if (tranId) {
        const updated = await Transaction.findOneAndUpdate(
          { transactionId: tranId, status: "PENDING" },
          { $set: { status: "FAILED" } },
          { returnDocument: "after" },
        );
        if (updated) {
          await CollectionRequest.updateOne(
            {
              _id: updated.request,
              status: "AWAITING_PAYMENT",
              paymentStatus: { $ne: "PAID" },
            },
            { $set: { paymentStatus: "FAILED" } },
          );
        }
      }
    }

    return res.json({ received: true });
  },
);

/* ---------- Customer routes ---------- */
paymentRouter.use(verifyToken, requireRole("customer"));

const initSchema = z.object({
  requestId: z.string().refine((v) => isValidObjectId(v), "Invalid request"),
});

paymentRouter.post("/init", async (req, res) => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return res
      .status(500)
      .json({ success: false, message: "Stripe is not configured" });
  }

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
  if (!request) {
    return res
      .status(404)
      .json({ success: false, message: "Request not found" });
  }

  if (request.status !== "AWAITING_PAYMENT" || request.finalFee == null) {
    return res.status(400).json({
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

  try {
    const unitAmount = Math.round(request.finalFee * 100);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: transactionId,
      customer_email: request.customerEmail || undefined,
      metadata: {
        transactionId,
        requestId: String(request._id),
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "bdt",
            unit_amount: unitAmount,
            product_data: {
              name: `Waste collection ${request.requestNumber}`,
            },
          },
        },
      ],
      success_url: `${clientUrl()}/dashboard/requests/${request._id}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: resultUrl(String(request._id), "cancelled"),
    });

    if (!session.url) {
      throw new Error("Stripe Checkout URL missing");
    }

    return res.json({ success: true, url: session.url });
  } catch (error) {
    txn.status = "FAILED";
    await txn.save();
    await CollectionRequest.updateOne(
      { _id: request._id },
      { $set: { paymentStatus: "FAILED" } },
    );
    return res.status(502).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Could not start Stripe payment",
    });
  }
});

const confirmSchema = z.object({
  sessionId: z.string().min(1),
});

// backup confirmation from client after redirect
paymentRouter.post("/confirm", async (req, res) => {
  const parsed = confirmSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid sessionId" });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(
      parsed.data.sessionId,
    );
    const txnId =
      session.metadata?.transactionId || session.client_reference_id;
    const txn = txnId
      ? await Transaction.findOne({
          transactionId: txnId,
          customerId: req.user!.id,
        })
      : null;

    if (!txn) {
      return res
        .status(404)
        .json({ success: false, message: "Transaction not found" });
    }

    const result = await finalizeStripeSession(session);
    return res.json({ success: result.ok, requestId: result.requestId });
  } catch {
    return res
      .status(400)
      .json({ success: false, message: "Could not confirm payment" });
  }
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
