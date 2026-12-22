import { Router } from "express";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { User } from "../models/User.js";

export const meRouter = Router();

meRouter.get("/me", verifyToken, async (req, res) => {
  try {
    const authUser = (req as unknown as { user?: Record<string, unknown> })
      .user;
    const userId =
      (authUser?._id as string | undefined) ||
      (authUser?.id as string | undefined) ||
      (authUser?.userId as string | undefined);

    const dbUser = userId
      ? await User.findById(userId).select("-password").lean()
      : authUser;

    if (!dbUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, user: dbUser });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load profile" });
  }
});

meRouter.patch("/me", verifyToken, async (req, res) => {
  try {
    const authUser = (req as unknown as { user?: Record<string, unknown> })
      .user;
    const userId =
      (authUser?._id as string | undefined) ||
      (authUser?.id as string | undefined) ||
      (authUser?.userId as string | undefined);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { name, phone, address, areaId } = req.body ?? {};
    const updateData: Record<string, unknown> = {};

    if (typeof name === "string" && name.trim()) updateData.name = name.trim();
    if (typeof phone === "string") updateData.phone = phone.trim();
    if (typeof address === "string") updateData.address = address.trim();
    if (typeof areaId === "string") updateData.areaId = areaId.trim() || null;

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true },
    )
      .select("-password")
      .lean();

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, user: updated });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update profile" });
  }
});

meRouter.get("/admin-ping", verifyToken, requireRole("admin"), (_req, res) => {
  res.json({ success: true, message: "Hello admin" });
});
