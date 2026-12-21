import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { TIME_SLOTS } from "../constants.js";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { Area } from "../models/Area.js";
import { Category } from "../models/Category.js";
import {
  CollectionRequest,
  REQUEST_STATUS,
} from "../models/CollectionRequest.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { generateRequestNumber, round2 } from "../utils/helpers.js";
import { firstError, isDuplicate } from "../utils/http.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";

const objectId = z
  .string()
  .refine((value) => isValidObjectId(value), "Invalid id");

const createSchema = z
  .object({
    items: z
      .array(
        z.object({
          categoryId: objectId,
          estimatedWeight: z
            .number("Estimated weight is required")
            .min(0.1, "Estimated weight must be at least 0.1 kg")
            .max(10000),
          description: z.string().trim().max(300).optional(),
          image: z.url().optional(),
        }),
      )
      .min(1, "Select at least one waste category")
      .max(20),
    address: z.string().trim().min(5, "Pickup address is too short").max(300),
    areaId: objectId,
    preferredDate: z.coerce.date("Preferred pickup date is required"),
    preferredTimeSlot: z.enum(TIME_SLOTS, "Select a valid time slot"),
    instructions: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) =>
      new Set(data.items.map((item) => item.categoryId)).size ===
      data.items.length,
    {
      message: "Each category can be added only once",
      path: ["items"],
    },
  );

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"] as const;
const notFound = { success: false, message: "Request not found" };

export const customerRequestRouter = Router();
customerRequestRouter.use(verifyToken, requireRole("customer"));

/* ---------- Create ---------- */
customerRequestRouter.post("/", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  const data = parsed.data;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (data.preferredDate < today) {
    return res.status(400).json({
      success: false,
      message: "Preferred pickup date cannot be in the past",
    });
  }

  const customerId = req.user!.id;
  const [categories, area, customer] = await Promise.all([
    Category.find({
      _id: { $in: data.items.map((i) => i.categoryId) },
      isActive: true,
    }),
    Area.findOne({ _id: data.areaId, isActive: true }),
    User.findById(customerId).select("phone").lean(),
  ]);

  if (!area) {
    return res.status(400).json({
      success: false,
      message: "Selected service area is not available",
    });
  }
  if (categories.length !== data.items.length) {
    return res.status(400).json({
      success: false,
      message: "One or more selected categories are not available",
    });
  }

  // price is copied from the category now, so later price changes do not affect this request
  const items = data.items.map((item) => {
    const category = categories.find((c) => String(c._id) === item.categoryId)!;
    return {
      category: category._id,
      categoryName: category.name,
      pricePerKg: category.pricePerKg,
      estimatedWeight: item.estimatedWeight,
      description: item.description,
      image: item.image,
    };
  });
  const estimatedFee = round2(
    items.reduce(
      (sum, item) => sum + item.estimatedWeight * item.pricePerKg,
      0,
    ),
  );

  let request = null;
  for (let attempt = 0; attempt < 5 && !request; attempt++) {
    try {
      request = await CollectionRequest.create({
        requestNumber: generateRequestNumber(),
        customerId,
        customerName: req.user!.name,
        customerEmail: req.user!.email,
        customerPhone: customer?.phone ?? undefined,
        items,
        address: data.address,
        area: area._id,
        preferredDate: data.preferredDate,
        preferredTimeSlot: data.preferredTimeSlot,
        instructions: data.instructions,
        estimatedFee,
        status: "REQUESTED",
        paymentStatus: "UNPAID",
      });
    } catch (error) {
      if (!isDuplicate(error)) throw error;
    }
  }
  if (!request) {
    return res
      .status(500)
      .json({ success: false, message: "Could not create request, try again" });
  }

  notifyAdmins(
    "New collection request",
    `${req.user!.name} submitted request ${request.requestNumber}.`,
    "/admin/requests",
  );

  res.status(201).json({ success: true, data: request });
});

/* ---------- Dashboard summary ---------- */
customerRequestRouter.get("/summary", async (req, res) => {
  const customerId = req.user!.id;

  const [totals, statusCounts, paid] = await Promise.all([
    CollectionRequest.aggregate([
      { $match: { customerId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: {
            $sum: { $cond: [{ $eq: ["$status", "REQUESTED"] }, 1, 0] },
          },
          scheduled: {
            $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
          },
          collectedWeight: { $sum: { $sum: "$items.actualWeight" } },
        },
      },
    ]),
    CollectionRequest.aggregate([
      { $match: { customerId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Transaction.aggregate([
      { $match: { customerId, status: "PAID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  const row = totals[0] ?? {};
  res.json({
    success: true,
    data: {
      total: row.total ?? 0,
      pending: row.pending ?? 0,
      scheduled: row.scheduled ?? 0,
      completed: row.completed ?? 0,
      collectedWeight: round2(row.collectedWeight ?? 0),
      totalPaid: round2(paid[0]?.total ?? 0),
      statusCounts: statusCounts.map((s) => ({
        status: s._id as string,
        count: s.count as number,
      })),
    },
  });
});

/* ---------- List (search, filter, sort, pagination) ---------- */
customerRequestRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const sort = req.query.sort === "oldest" ? 1 : -1;

  const filter: Record<string, unknown> = { customerId: req.user!.id };
  if (search)
    filter.requestNumber = { $regex: escapeRegex(search), $options: "i" };
  if ((REQUEST_STATUS as readonly string[]).includes(status))
    filter.status = status;

  const [data, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber status paymentStatus estimatedFee finalFee items.categoryName preferredDate createdAt",
      )
      .sort({ createdAt: sort })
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

/* ---------- Details (own request only) ---------- */
customerRequestRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const request = await CollectionRequest.findOne({
    _id: req.params.id,
    customerId: req.user!.id,
  })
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

/* ---------- Cancel (only before collection starts) ---------- */
customerRequestRouter.patch("/:id/cancel", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const filter: Record<string, unknown> = {
    _id: req.params.id,
    customerId: req.user!.id,
    status: { $in: [...CANCELLABLE] },
  };

  const request = await CollectionRequest.findOneAndUpdate(
    filter,
    { $set: { status: "CANCELLED" } },
    { returnDocument: "after" },
  );

  if (!request) {
    const exists = await CollectionRequest.exists({
      _id: req.params.id,
      customerId: req.user!.id,
    });
    if (!exists) return res.status(404).json(notFound);
    return res.status(400).json({
      success: false,
      message:
        "This request can no longer be cancelled because collection has started",
    });
  }

  notifyAdmins(
    "Request cancelled",
    `${req.user!.name} cancelled ${request.requestNumber}.`,
    "/admin/requests",
  );
  if (request.operatorId) {
    notifyUser(
      request.operatorId,
      "Request cancelled",
      `Request ${request.requestNumber} was cancelled by the customer.`,
      "/operator/requests",
    );
  }

  res.json({ success: true, data: request });
});
