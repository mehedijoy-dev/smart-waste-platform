import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import { Router } from "express";
import { isValidObjectId } from "mongoose";
import Stripe from "stripe";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { Transaction } from "../models/Transaction.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError, isDuplicate } from "../utils/http.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";

let stripeClient: Stripe | undefined;
function getStripe() {
  if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY!);
  return stripeClient;
}

const currency = () => (process.env.STRIPE_CURRENCY || "bdt").toLowerCase();
const fxRate = () => Number(process.env.STRIPE_FX_RATE) || 1;
// Stripe wants the smallest unit (poisha / cents)
const toMinorUnits = (amount: number) => Math.round((amount / fxRate()) * 100);

const MIN_MINOR_UNITS_BDT = Number(process.env.STRIPE_MIN_MINOR_UNITS) || 7000; // ~৳70 to clear Stripe's $0.50 minimum
const MIN_MINOR_UNITS_DEFAULT = 50; // $0.50 in cents

function getMinMinorUnits(curr: string): number {
  if (curr === "bdt") return MIN_MINOR_UNITS_BDT;
  return MIN_MINOR_UNITS_DEFAULT;
}

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const resultUrl = (requestId: string | undefined, result: string) =>
  requestId
    ? `${clientUrl()}/dashboard/requests/${requestId}?payment=${result}`
    : `${clientUrl()}/dashboard/requests`;

type FinalizeResult = { ok: boolean; requestId?: string };

// Asks Stripe itself whether the session is paid, then saves the result.
// Safe to call many times (success page, webhook, refresh).
async function finalizeSession(
  sessionId: string,
  customerId?: string,
): Promise<FinalizeResult> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  const tranId = session.client_reference_id;
  if (!tranId) return { ok: false };

  const txn = await Transaction.findOne({ transactionId: tranId });
  if (!txn || txn.valId !== session.id) return { ok: false };
  if (customerId && txn.customerId !== customerId) return { ok: false };

  const requestId = String(txn.request);
  if (txn.status === "PAID") return { ok: true, requestId };

  const valid =
    session.payment_status === "paid" &&
    session.currency === currency() &&
    session.amount_total === toMinorUnits(txn.amount);
  if (!valid) return { ok: false, requestId };

  try {
    const paidFilter: Record<string, unknown> = {
      _id: txn._id,
      status: { $in: ["PENDING", "FAILED"] },
    };
    const paid = await Transaction.findOneAndUpdate(
      paidFilter,
      { $set: { status: "PAID", method: "card", paidAt: new Date() } },
      { returnDocument: "after" },
    );
    if (!paid) return { ok: true, requestId }; // already processed by another call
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

// failed, cancelled or expired attempts never mark the request as paid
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

/* ---------- Stripe webhook (raw body, mounted in index.ts) ---------- */
export async function stripeWebhook(req: Request, res: Response) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers["stripe-signature"];
  if (!secret || typeof signature !== "string") {
    return res.status(400).send("Webhook is not configured");
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(req.body, signature, secret);
  } catch {
    return res.status(400).send("Invalid signature");
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    await finalizeSession(session.id);
  } else if (event.type === "checkout.session.expired") {
    await markUnsuccessful(session.client_reference_id ?? undefined, "UNPAID");
  }
  res.json({ received: true });
}

export const paymentRouter = Router();

/* ---------- Cancel redirect from Stripe (no login needed) ---------- */
paymentRouter.get("/callback/cancel", async (req, res) => {
  const requestId = await markUnsuccessful(
    String(req.query.tran_id || ""),
    "UNPAID",
  );
  res.redirect(resultUrl(requestId, "cancelled"));
});

/* ---------- Customer routes ---------- */
paymentRouter.use(verifyToken, requireRole("customer"));

const initSchema = z.object({
  requestId: z.string().refine((v) => isValidObjectId(v), "Invalid request"),
});
const confirmSchema = z.object({ sessionId: z.string().min(5) });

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

  const curr = currency();
  const unitAmount = toMinorUnits(request.finalFee);
  const minUnits = getMinMinorUnits(curr);
  if (unitAmount < minUnits) {
    const minDisplay =
      curr === "bdt"
        ? `৳${(minUnits / 100).toFixed(0)}`
        : `$${(minUnits / 100).toFixed(2)}`;
    return res.status(400).json({
      success: false,
      message: `Minimum card payment is ${minDisplay} for Stripe checkout.`,
    });
  }

  // close any older unfinished checkout for this request
  const pending = await Transaction.find({
    request: request._id,
    status: "PENDING",
  });
  for (const old of pending) {
    if (old.valId) {
      try {
        await getStripe().checkout.sessions.expire(old.valId);
      } catch {
        // already closed
      }
    }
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

  const serverUrl = process.env.SERVER_URL || "http://localhost:5000";
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      client_reference_id: transactionId,
      customer_email: request.customerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: curr,
            unit_amount: unitAmount,
            product_data: { name: `Waste collection ${request.requestNumber}` },
          },
        },
      ],
      metadata: { transactionId, requestId: String(request._id) },
      success_url: `${clientUrl()}/dashboard/requests/${request._id}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${serverUrl}/api/payments/callback/cancel?tran_id=${transactionId}`,
    });

    txn.valId = session.id;
    await txn.save();
    res.json({ success: true, url: session.url });
  } catch (error) {
    txn.status = "FAILED";
    await txn.save();
    await CollectionRequest.updateOne(
      { _id: request._id },
      { $set: { paymentStatus: "FAILED" } },
    );
    res.status(502).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Could not start the payment",
    });
  }
});

// called when the customer comes back from Stripe, Stripe itself is asked if it was paid
paymentRouter.post("/confirm", async (req, res) => {
  const parsed = confirmSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  try {
    const result = await finalizeSession(parsed.data.sessionId, req.user!.id);
    res.json({ success: true, paid: result.ok });
  } catch {
    res.status(502).json({
      success: false,
      message: "Could not verify the payment with Stripe",
    });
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
