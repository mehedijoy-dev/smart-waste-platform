import { Router } from "express";
import { verifyToken } from "../middleware/auth.js";
import { Notification } from "../models/Notification.js";

export const notificationRouter = Router();

notificationRouter.use(verifyToken);

// GET /api/notifications
notificationRouter.get("/", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = await Notification.countDocuments({
      userId,
      read: false,
    });

    return res.json({ notifications, unreadCount });
  } catch (error) {
    console.error("GET /api/notifications error:", error);
    return res.status(500).json({ message: "Failed to load notifications" });
  }
});

// PATCH /api/notifications/read-all
notificationRouter.patch("/read-all", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    await Notification.updateMany(
      { userId, read: false },
      { $set: { read: true } },
    );

    return res.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/notifications/read-all error:", error);
    return res.status(500).json({ message: "Failed to mark all as read" });
  }
});

// PATCH /api/notifications/:id/read
notificationRouter.patch("/:id/read", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: { read: true } },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "Notification not found" });
    }

    return res.json({ notification: updated });
  } catch (error) {
    console.error("PATCH /api/notifications/:id/read error:", error);
    return res.status(500).json({ message: "Failed to update notification" });
  }
});
