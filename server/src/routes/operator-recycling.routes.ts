import { Router } from "express";
import { isValidObjectId, Types } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { RecyclingCenter } from "../models/RecyclingCenter.js";
import { round2 } from "../utils/helpers.js";
import { firstError } from "../utils/http.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";

const itemSchema = z.object({
  recyclableWeight: z.number("Enter the recyclable weight").min(0).max(100000),
  nonRecyclableWeight: z
    .number("Enter the non-recyclable weight")
    .min(0)
    .max(100000),
  recyclingCenter: z
    .string()
    .refine((v) => isValidObjectId(v), "Invalid recycling center")
    .optional(),
  processingNotes: z.string().trim().max(300).optional(),
});

const notFound = { success: false, message: "Request not found" };

export const operatorRecyclingRouter = Router();
operatorRecyclingRouter.use(verifyToken, requireRole("operator"));

/* ---------- Paid requests waiting for recycling (or completed ones) ---------- */
operatorRecyclingRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 20);
  const status = req.query.status === "COMPLETED" ? "COMPLETED" : "PAID";

  const filter: Record<string, unknown> = { operatorId: req.user!.id, status };
  const [data, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select("requestNumber customerName status items updatedAt")
      .sort({ updatedAt: -1 })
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

operatorRecyclingRouter.get("/centers", async (_req, res) => {
  const centers = await RecyclingCenter.find({ isActive: true })
    .select("name address")
    .sort({ name: 1 })
    .lean();
  res.json({ success: true, data: centers });
});

/* ---------- Save recycling info for one waste category ---------- */
operatorRecyclingRouter.patch("/:id/items/:itemId", async (req, res) => {
  if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.itemId)) {
    return res.status(404).json(notFound);
  }
  const parsed = itemSchema.safeParse(req.body);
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
  if (request.status !== "PAID") {
    return res.status(400).json({
      success: false,
      message: "Recycling can only be recorded after the payment is completed",
    });
  }

  const item = request.items.id(req.params.itemId);
  if (!item || item.actualWeight == null) {
    return res
      .status(404)
      .json({ success: false, message: "Waste item not found" });
  }

  const recyclable = round2(parsed.data.recyclableWeight);
  const nonRecyclable = round2(parsed.data.nonRecyclableWeight);
  if (Math.abs(recyclable + nonRecyclable - item.actualWeight) > 0.01) {
    return res.status(400).json({
      success: false,
      message: `Recyclable (${recyclable} kg) + non-recyclable (${nonRecyclable} kg) must equal the collected weight (${item.actualWeight} kg)`,
    });
  }

  if (parsed.data.recyclingCenter) {
    const center = await RecyclingCenter.findOne({
      _id: parsed.data.recyclingCenter,
      isActive: true,
    });
    if (!center) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Selected recycling center is not available",
        });
    }
    item.recyclingCenter = new Types.ObjectId(parsed.data.recyclingCenter);
  } else {
    item.recyclingCenter = undefined;
  }

  item.recyclableWeight = recyclable;
  item.nonRecyclableWeight = nonRecyclable;
  item.processingNotes = parsed.data.processingNotes;
  item.processingStatus = "PROCESSED";
  await request.save();

  res.json({ success: true, data: request });
});

/* ---------- Complete the request ---------- */
operatorRecyclingRouter.patch("/:id/complete", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const request = await CollectionRequest.findOne({
    _id: req.params.id,
    operatorId: req.user!.id,
  });
  if (!request) return res.status(404).json(notFound);
  if (request.status !== "PAID") {
    return res
      .status(400)
      .json({ success: false, message: "Only paid requests can be completed" });
  }
  if (!request.items.every((item) => item.processingStatus === "PROCESSED")) {
    return res.status(400).json({
      success: false,
      message: "Process every waste category before completing the request",
    });
  }

  request.status = "COMPLETED";
  await request.save();

  notifyUser(
    request.customerId,
    "Recycling completed",
    `Your request ${request.requestNumber} is complete. See the recycling summary.`,
    `/dashboard/requests/${request._id}`,
  );
  notifyAdmins(
    "Request completed",
    `Request ${request.requestNumber} was completed by ${req.user!.name}.`,
    "/admin/requests",
  );

  res.json({ success: true, data: request });
});
