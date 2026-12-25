import { Router, type Request } from "express";
import { isValidObjectId } from "mongoose";
import { verifyToken } from "../middleware/auth.js";
import { Notification } from "../models/Notification.js";

export const notificationRouter = Router();

notificationRouter.use(verifyToken);

function getUserId(req: Request): string | undefined {
  const authUser = (req as unknown as { user?: Record<string, unknown> }).user;
  const raw = authUser?._id ?? authUser?.id ?? authUser?.userId;
  return typeof raw === "string" && raw.trim() ? raw : undefined;
}

// GET /api/notifications
notificationRouter.get("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean(),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    return res.json({
      success: true,
      data: notifications,
      notifications,
      unreadCount,
    });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load notifications" });
  }
});

// PATCH /api/notifications/read-all
notificationRouter.patch("/read-all", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    await Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true, read: true } },
    );

    return res.json({ success: true, unreadCount: 0 });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to mark notifications as read",
    });
  }
});

// PATCH /api/notifications/:id/read
notificationRouter.patch("/:id/read", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid notification id" });
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { $set: { isRead: true, read: true } },
      { new: true },
    ).lean();

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    return res.json({ success: true, data: updated });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update notification" });
  }
});
