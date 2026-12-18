import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { Area } from "../models/Area.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError, isDuplicate } from "../utils/http.js";

const areaBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Area name must be at least 2 characters")
    .max(80),
  city: z.string().trim().min(2, "City or district is required").max(80),
  description: z.string().trim().min(5, "Add a short description").max(300),
  isActive: z.boolean().default(true),
});
const updateSchema = areaBodySchema.partial();

const notFound = { success: false, message: "Area not found" };
const duplicate = {
  success: false,
  message: "This area already exists in the selected city",
};

/* ---------- Public: only active areas (used in the pickup form) ---------- */
export const areaRouter = Router();

areaRouter.get("/", async (_req, res) => {
  const areas = await Area.find({ isActive: true }).sort({ city: 1, name: 1 });
  res.json({ success: true, data: areas });
});

/* ---------- Admin only ---------- */
export const adminAreaRouter = Router();
adminAreaRouter.use(verifyToken, requireRole("admin"));

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
  city: { city: 1, name: 1 },
};

adminAreaRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const sort = SORTS[String(req.query.sort)] ?? SORTS.newest;

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { city: regex }];
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [data, total] = await Promise.all([
    Area.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Area.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

adminAreaRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const area = await Area.findById(req.params.id);
  if (!area) return res.status(404).json(notFound);
  res.json({ success: true, data: area });
});

adminAreaRouter.post("/", async (req, res) => {
  const parsed = areaBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  try {
    const area = await Area.create(parsed.data);
    res.status(201).json({ success: true, data: area });
  } catch (error) {
    if (isDuplicate(error)) return res.status(409).json(duplicate);
    throw error;
  }
});

adminAreaRouter.patch("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  try {
    const area = await Area.findByIdAndUpdate(req.params.id, parsed.data, {
      new: true,
      runValidators: true,
    });
    if (!area) return res.status(404).json(notFound);
    res.json({ success: true, data: area });
  } catch (error) {
    if (isDuplicate(error)) return res.status(409).json(duplicate);
    throw error;
  }
});

adminAreaRouter.delete("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const used = await CollectionRequest.exists({ area: req.params.id });
  if (used) {
    const area = await Area.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!area) return res.status(404).json(notFound);
    return res.json({
      success: true,
      deactivated: true,
      message:
        "Area is used in collection requests, so it was deactivated instead of deleted",
    });
  }

  const deleted = await Area.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json(notFound);
  res.json({ success: true, deactivated: false, message: "Area deleted" });
});
