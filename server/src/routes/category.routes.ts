import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { Category } from "../models/Category.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500),
  image: z.url("A valid category image is required"),
  pricePerKg: z
    .number("Price must be a number")
    .min(0, "Price cannot be negative")
    .max(100000),
  acceptedExamples: z.array(z.string().trim().min(1)).max(20).default([]),
  isActive: z.boolean().default(true),
});
const updateSchema = categorySchema.partial();

function firstError(error: z.ZodError) {
  const issue = error.issues[0];
  const field = issue.path.join(".");
  return field ? `${field}: ${issue.message}` : issue.message;
}

function isDuplicate(error: unknown) {
  return (error as { code?: number })?.code === 11000;
}

const notFound = { success: false, message: "Category not found" };

/* ---------- Public: only active categories ---------- */
export const categoryRouter = Router();

categoryRouter.get("/", async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, data: categories });
});

categoryRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const category = await Category.findOne({
    _id: req.params.id,
    isActive: true,
  });
  if (!category) return res.status(404).json(notFound);
  res.json({ success: true, data: category });
});

/* ---------- Admin only ---------- */
export const adminCategoryRouter = Router();
adminCategoryRouter.use(verifyToken, requireRole("admin"));

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
  "price-low": { pricePerKg: 1 },
  "price-high": { pricePerKg: -1 },
};

adminCategoryRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const sort = SORTS[String(req.query.sort)] ?? SORTS.newest;

  const filter: Record<string, unknown> = {};
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [data, total] = await Promise.all([
    Category.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Category.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

adminCategoryRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json(notFound);
  res.json({ success: true, data: category });
});

adminCategoryRouter.post("/", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  try {
    const category = await Category.create(parsed.data);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    if (isDuplicate(error)) {
      return res
        .status(409)
        .json({
          success: false,
          message: "A category with this name already exists",
        });
    }
    throw error;
  }
});

adminCategoryRouter.patch("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      parsed.data,
      {
        new: true,
        runValidators: true,
      },
    );
    if (!category) return res.status(404).json(notFound);
    res.json({ success: true, data: category });
  } catch (error) {
    if (isDuplicate(error)) {
      return res
        .status(409)
        .json({
          success: false,
          message: "A category with this name already exists",
        });
    }
    throw error;
  }
});

adminCategoryRouter.delete("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const used = await CollectionRequest.exists({
    "items.category": req.params.id,
  });
  if (used) {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!category) return res.status(404).json(notFound);
    return res.json({
      success: true,
      deactivated: true,
      message:
        "Category is used in collection requests, so it was deactivated instead of deleted",
    });
  }

  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json(notFound);
  res.json({ success: true, deactivated: false, message: "Category deleted" });
});
