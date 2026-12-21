import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { TIME_SLOTS } from "../constants.js";
import { requireRole, verifyToken } from "../middleware/auth.js";
import {
  CollectionRequest,
  REQUEST_STATUS,
} from "../models/CollectionRequest.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { round2 } from "../utils/helpers.js";
import { firstError } from "../utils/http.js";
import { notifyUser } from "../utils/notify.js";

const objectId = z.string().refine((v) => isValidObjectId(v), "Invalid id");

const scheduleSchema = z.object({
  date: z.coerce.date("Select a pickup date"),
  timeSlot: z.enum(TIME_SLOTS, "Select a time slot"),
});

const collectSchema = z.object({
  items: z
    .array(
      z.object({
        itemId: objectId,
        actualWeight: z
          .number("Enter the actual weight")
          .min(0.01, "Actual weight must be at least 0.01 kg")
          .max(100000, "Actual weight is too large"),
      }),
    )
    .min(1),
  collectionProof: z.url().optional(),
  collectionNotes: z.string().trim().max(500).optional(),
});

const notFound = { success: false, message: "Request not found" };
const COLLECTED_STATUSES = ["COLLECTED", "AWAITING_PAYMENT", "PAID"];

export const operatorRequestRouter = Router();
operatorRequestRouter.use(verifyToken, requireRole("operator"));

/* ---------- Dashboard summary ---------- */
operatorRequestRouter.get("/summary", async (req, res) => {
  const operatorId = req.user!.id;

  const [totals, statusCounts, categories] = await Promise.all([
    CollectionRequest.aggregate([
      { $match: { operatorId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          newAssigned: {
            $sum: { $cond: [{ $eq: ["$status", "APPROVED"] }, 1, 0] },
          },
          scheduled: {
            $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] },
          },
          collected: {
            $sum: { $cond: [{ $in: ["$status", COLLECTED_STATUSES] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
          },
          collectedWeight: { $sum: { $sum: "$items.actualWeight" } },
        },
      },
    ]),
    CollectionRequest.aggregate([
      { $match: { operatorId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    CollectionRequest.aggregate([
      { $match: { operatorId } },
      { $unwind: "$items" },
      { $match: { "items.actualWeight": { $exists: true } } },
      {
        $group: {
          _id: "$items.categoryName",
          weight: { $sum: "$items.actualWeight" },
        },
      },
      { $sort: { weight: -1 } },
    ]),
  ]);

  const row = totals[0] ?? {};
  res.json({
    success: true,
    data: {
      total: row.total ?? 0,
      newAssigned: row.newAssigned ?? 0,
      scheduled: row.scheduled ?? 0,
      collected: row.collected ?? 0,
      completed: row.completed ?? 0,
      collectedWeight: round2(row.collectedWeight ?? 0),
      statusCounts: statusCounts.map((s) => ({
        status: s._id as string,
        count: s.count as number,
      })),
      categoryWeights: categories.map((c) => ({
        name: c._id as string,
        weight: round2(c.weight as number),
      })),
    },
  });
});

/* ---------- Assigned requests (only this operator's) ---------- */
const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  pickup: { preferredDate: 1 },
};

operatorRequestRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const sort = SORTS[String(req.query.sort)] ?? SORTS.newest;

  const filter: Record<string, unknown> = { operatorId: req.user!.id };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { customerName: regex }];
  }
  if ((REQUEST_STATUS as readonly string[]).includes(status))
    filter.status = status;

  const [data, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber customerName address status paymentStatus items.categoryName items.estimatedWeight preferredDate preferredTimeSlot createdAt",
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

operatorRequestRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const request = await CollectionRequest.findOne({
    _id: req.params.id,
    operatorId: req.user!.id,
  })
    .populate("area", "name city")
    .populate("items.recyclingCenter", "name")
    .lean();
  if (!request) return res.status(404).json(notFound);
  res.json({ success: true, data: request });
});

/* ---------- Confirm pickup schedule ---------- */
operatorRequestRouter.patch("/:id/schedule", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = scheduleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (parsed.data.date < today) {
    return res
      .status(400)
      .json({ success: false, message: "Pickup date cannot be in the past" });
  }

  const filter: Record<string, unknown> = {
    _id: req.params.id,
    operatorId: req.user!.id,
    status: { $in: ["APPROVED", "SCHEDULED"] },
  };
  const request = await CollectionRequest.findOneAndUpdate(
    filter,
    {
      $set: {
        scheduledDate: parsed.data.date,
        scheduledTimeSlot: parsed.data.timeSlot,
        status: "SCHEDULED",
      },
    },
    { returnDocument: "after" },
  );

  if (!request) {
    const exists = await CollectionRequest.exists({
      _id: req.params.id,
      operatorId: req.user!.id,
    });
    if (!exists) return res.status(404).json(notFound);
    return res.status(400).json({
      success: false,
      message: "The schedule can only be set before the waste is collected",
    });
  }

  notifyUser(
    request.customerId,
    "Pickup scheduled",
    `Pickup for ${request.requestNumber} is scheduled for ${parsed.data.date.toDateString()}, ${parsed.data.timeSlot}.`,
    `/dashboard/requests/${request._id}`,
  );

  res.json({ success: true, data: request });
});

/* ---------- Record collection and calculate the final fee ---------- */
operatorRequestRouter.patch("/:id/collect", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = collectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const request = await CollectionRequest.findOne({
    _id: req.params.id,
    operatorId: req.user!.id,
  });
  if (!request) return res.status(404).json(notFound);
  if (request.status !== "SCHEDULED") {
    return res.status(400).json({
      success: false,
      message: "Confirm the pickup schedule before recording the collection",
    });
  }

  const weights = new Map(
    parsed.data.items.map((i) => [i.itemId, i.actualWeight]),
  );
  if (weights.size !== request.items.length) {
    return res.status(400).json({
      success: false,
      message: "Enter the actual weight for every waste category",
    });
  }
  for (const item of request.items) {
    const weight = weights.get(String(item._id));
    if (weight === undefined) {
      return res.status(400).json({
        success: false,
        message: "Enter the actual weight for every waste category",
      });
    }
    item.actualWeight = weight;
  }

  // final fee = sum(actual weight x the price saved when the request was created)
  request.finalFee = round2(
    request.items.reduce(
      (sum, item) => sum + (item.actualWeight ?? 0) * item.pricePerKg,
      0,
    ),
  );
  request.collectionDate = new Date();
  request.collectionProof = parsed.data.collectionProof;
  request.collectionNotes = parsed.data.collectionNotes;
  request.status = "AWAITING_PAYMENT";
  await request.save();

  notifyUser(
    request.customerId,
    "Waste collected",
    `Your waste for ${request.requestNumber} was collected. Final fee: ৳${request.finalFee}. Please complete the payment.`,
    `/dashboard/requests/${request._id}`,
  );

  res.json({ success: true, data: request });
});
