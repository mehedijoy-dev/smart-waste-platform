import { Router } from "express";
import mongoose, { isValidObjectId, Types } from "mongoose";
import { z } from "zod";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { User } from "../models/User.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { firstError } from "../utils/http.js";

const phoneRegex = /^(\+?88)?01[3-9]\d{8}$/;

const createSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  phone: z.string().regex(phoneRegex, "Enter a valid Bangladeshi phone number"),
  password: z
    .string()
    .min(6, "Temporary password must be at least 6 characters"),
});

const updateSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: z
      .string()
      .regex(phoneRegex, "Enter a valid Bangladeshi phone number"),
    isActive: z.boolean(),
  })
  .partial();

const notFound = { success: false, message: "Operator not found" };
const ACTIVE_STATUSES = [
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
];

async function getStats(ids: string[]) {
  const rows = await CollectionRequest.aggregate([
    { $match: { operatorId: { $in: ids } } },
    {
      $group: {
        _id: "$operatorId",
        total: { $sum: 1 },
        active: {
          $sum: { $cond: [{ $in: ["$status", ACTIVE_STATUSES] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
        },
        collectedWeight: { $sum: { $sum: "$items.actualWeight" } },
      },
    },
  ]);
  return Object.fromEntries(rows.map((row) => [row._id as string, row]));
}

const emptyStats = { total: 0, active: 0, completed: 0, collectedWeight: 0 };

async function removeUserDocs(userId: Types.ObjectId) {
  const match = { userId: { $in: [userId, String(userId)] } };
  await Promise.all([
    mongoose.connection.collection("session").deleteMany(match),
    mongoose.connection.collection("account").deleteMany(match),
    User.deleteOne({ _id: userId }),
  ]);
}

export const adminOperatorRouter = Router();
adminOperatorRouter.use(verifyToken, requireRole("admin"));

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
};

adminOperatorRouter.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "");
  const sort = SORTS[String(req.query.sort)] ?? SORTS.newest;

  const filter: Record<string, unknown> = { role: "operator" };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  if (status === "active") filter.isActive = { $ne: false };
  if (status === "inactive") filter.isActive = false;

  const [operators, total] = await Promise.all([
    User.find(filter)
      .select("name email phone image isActive createdAt")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const stats = await getStats(operators.map((op) => String(op._id)));
  const data = operators.map((op) => ({
    ...op,
    stats: stats[String(op._id)] ?? emptyStats,
  }));

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

adminOperatorRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const operator = await User.findOne({ _id: req.params.id, role: "operator" })
    .select("name email phone image isActive createdAt")
    .lean();
  if (!operator) return res.status(404).json(notFound);

  const id = String(operator._id);
  const [stats, recentRequests] = await Promise.all([
    getStats([id]),
    CollectionRequest.find({ operatorId: id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("requestNumber customerName status paymentStatus createdAt")
      .lean(),
  ]);

  res.json({
    success: true,
    data: { ...operator, stats: stats[id] ?? emptyStats },
    recentRequests,
  });
});

adminOperatorRouter.post("/", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }
  const { name, email, phone, password } = parsed.data;

  const origin = process.env.BETTER_AUTH_URL!;
  const signUp = await fetch(`${origin}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ name, email, password, phone }),
  });
  const body = (await signUp.json().catch(() => ({}))) as {
    message?: string;
    user?: { id: string };
  };

  if (!signUp.ok || !body.user?.id) {
    return res.status(signUp.status === 422 ? 409 : 400).json({
      success: false,
      message: body.message || "Could not create operator",
    });
  }

  const userId = new Types.ObjectId(body.user.id);
  try {
    await User.updateOne(
      { _id: userId },
      { $set: { role: "operator", isActive: true, emailVerified: true } },
    );
    // sign-up opens a session for the new user, the admin does not need it
    await mongoose.connection
      .collection("session")
      .deleteMany({ userId: { $in: [userId, String(userId)] } });
  } catch (error) {
    await removeUserDocs(userId);
    throw error;
  }

  const operator = await User.findById(userId)
    .select("name email phone isActive createdAt")
    .lean();
  res.status(201).json({ success: true, data: operator });
});

adminOperatorRouter.patch("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const operator = await User.findOneAndUpdate(
    { _id: req.params.id, role: "operator" },
    { $set: parsed.data },
    { new: true },
  )
    .select("name email phone isActive createdAt")
    .lean();
  if (!operator) return res.status(404).json(notFound);

  res.json({ success: true, data: operator });
});

adminOperatorRouter.delete("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json(notFound);

  const operator = await User.findOne({
    _id: req.params.id,
    role: "operator",
  }).select("_id");
  if (!operator) return res.status(404).json(notFound);

  const hasRecords = await CollectionRequest.exists({
    operatorId: String(operator._id),
  });
  if (hasRecords) {
    await User.updateOne({ _id: operator._id }, { $set: { isActive: false } });
    return res.json({
      success: true,
      deactivated: true,
      message:
        "Operator has collection records, so the account was deactivated instead of deleted",
    });
  }

  await removeUserDocs(operator._id as Types.ObjectId);
  res.json({ success: true, deactivated: false, message: "Operator deleted" });
});
