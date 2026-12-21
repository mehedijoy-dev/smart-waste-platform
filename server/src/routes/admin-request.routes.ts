import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import {
  CollectionRequest,
  PAYMENT_STATUS,
  REQUEST_STATUS,
} from "../models/CollectionRequest.js";
import { User } from "../models/User.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError } from "../utils/http.js";
import { notifyUser } from "../utils/notify.js";

// Admin can change a request only until collection starts
const BEFORE_COLLECTION = ["REQUESTED", "APPROVED", "SCHEDULED"];

const notFound = { success: false, message: "Request not found" };
const cannotChange = {
  success: false,
  message:
    "This request can no longer be changed because collection has started or it is closed",
};

const assignSchema = z.object({
  operatorId: z
    .string()
    .refine((value) => isValidObjectId(value), "Select a valid operator"),
});

const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Enter a rejection reason (at least 5 characters)")
    .max(300),
});

export const adminRequestRouter = Router();
adminRequestRouter.use(verifyToken, requireRole("admin"));

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  "fee-high": { estimatedFee: -1 },
  "fee-low": { estimatedFee: 1 },
};

/* ---------- List: search, filters, sort, pagination ---------- */
adminRequestRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const paymentStatus = String(req.query.paymentStatus || "");
  const sort = SORTS[String(req.query.sort)] ?? SORTS.newest;

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { customerName: regex }];
  }
  if ((REQUEST_STATUS as readonly string[]).includes(status))
    filter.status = status;
  if ((PAYMENT_STATUS as readonly string[]).includes(paymentStatus)) {
    filter.paymentStatus = paymentStatus;
  }

  const [data, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber customerName operatorName status paymentStatus estimatedFee finalFee items.categoryName preferredDate createdAt",
      )
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    CollectionRequest.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

/* ---------- Active operators for the assign dropdown (before /:id) ---------- */
adminRequestRouter.get("/operators", async (_req, res) => {
  const operators = await User.find({
    role: "operator",
    isActive: { $ne: false },
  })
    .select("name phone")
    .sort({ name: 1 })
    .lean();
  res.json({ success: true, data: operators });
});

/* ---------- Details ---------- */
adminRequestRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const request = await CollectionRequest.findById(req.params.id)
    .populate("area", "name city")
    .populate("items.recyclingCenter", "name")
    .lean();
  if (!request) return res.status(404).json(notFound);

  let operator = null;
  if (request.operatorId) {
    operator = await User.findById(request.operatorId)
      .select("name phone email")
      .lean();
  }

  res.json({ success: true, data: { ...request, operator } });
});

/* ---------- Approve and assign / reassign ---------- */
adminRequestRouter.patch("/:id/assign", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = assignSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const operator = await User.findOne({
    _id: parsed.data.operatorId,
    role: "operator",
    isActive: { $ne: false },
  })
    .select("name")
    .lean();
  if (!operator) {
    return res
      .status(400)
      .json({ success: false, message: "Selected operator is not available" });
  }

  const existing = await CollectionRequest.findById(req.params.id);
  if (!existing) return res.status(404).json(notFound);
  if (!BEFORE_COLLECTION.includes(String(existing.status))) {
    return res.status(400).json(cannotChange);
  }

  const isReassign = existing.status !== "REQUESTED";
  const previousOperatorId = existing.operatorId;
  const newOperatorId = String(operator._id);

  // a new operator has to confirm the pickup schedule again
  const updated = await CollectionRequest.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: {
        operatorId: newOperatorId,
        operatorName: operator.name as string,
        status: "APPROVED",
      },
      $unset: { scheduledDate: "", scheduledTimeSlot: "" },
    },
    { new: true },
  );
  if (!updated) {
    return res.status(409).json({
      success: false,
      message: "Request was just updated, refresh and try again",
    });
  }

  notifyUser(
    updated.customerId,
    isReassign ? "Operator changed" : "Request approved",
    isReassign
      ? `A new operator was assigned to request ${updated.requestNumber}.`
      : `Your request ${updated.requestNumber} was approved.`,
    `/dashboard/requests/${updated._id}`,
  );
  notifyUser(
    newOperatorId,
    "New request assigned",
    `Request ${updated.requestNumber} was assigned to you.`,
    `/operator/requests/${updated._id}`,
  );
  if (
    isReassign &&
    previousOperatorId &&
    previousOperatorId !== newOperatorId
  ) {
    notifyUser(
      previousOperatorId,
      "Request reassigned",
      `Request ${updated.requestNumber} was reassigned to another operator.`,
      "/operator/requests",
    );
  }

  res.json({ success: true, data: updated });
});

async function closeRequest(
  id: string,
  status: "REJECTED" | "CANCELLED",
  extra: Record<string, unknown> = {},
) {
  const filter: Record<string, unknown> = {
    _id: id,
    status: { $in: BEFORE_COLLECTION },
  };
  return CollectionRequest.findOneAndUpdate(
    filter,
    { $set: { status, ...extra } },
    { new: true },
  );
}

/* ---------- Reject ---------- */
adminRequestRouter.patch("/:id/reject", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = rejectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const request = await closeRequest(req.params.id, "REJECTED", {
    rejectionReason: parsed.data.reason,
  });
  if (!request) {
    const exists = await CollectionRequest.exists({ _id: req.params.id });
    return exists
      ? res.status(400).json(cannotChange)
      : res.status(404).json(notFound);
  }

  notifyUser(
    request.customerId,
    "Request rejected",
    `Request ${request.requestNumber} was rejected: ${parsed.data.reason}`,
    `/dashboard/requests/${request._id}`,
  );
  if (request.operatorId) {
    notifyUser(
      request.operatorId,
      "Request rejected",
      `Request ${request.requestNumber} was rejected by the admin.`,
      "/operator/requests",
    );
  }

  res.json({ success: true, data: request });
});

/* ---------- Cancel ---------- */
adminRequestRouter.patch("/:id/cancel", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const request = await closeRequest(req.params.id, "CANCELLED");
  if (!request) {
    const exists = await CollectionRequest.exists({ _id: req.params.id });
    return exists
      ? res.status(400).json(cannotChange)
      : res.status(404).json(notFound);
  }

  notifyUser(
    request.customerId,
    "Request cancelled",
    `Request ${request.requestNumber} was cancelled by the admin.`,
    `/dashboard/requests/${request._id}`,
  );
  if (request.operatorId) {
    notifyUser(
      request.operatorId,
      "Request cancelled",
      `Request ${request.requestNumber} was cancelled.`,
      "/operator/requests",
    );
  }

  res.json({ success: true, data: request });
});
