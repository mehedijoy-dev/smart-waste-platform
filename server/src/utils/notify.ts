import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";

export async function notifyUser(
  userId: string,
  title: string,
  message: string,
  link?: string,
) {
  try {
    await Notification.create({ userId, title, message, link });
  } catch (error) {
    console.error("Notification failed:", error);
  }
}

export async function notifyAdmins(
  title: string,
  message: string,
  link?: string,
) {
  try {
    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length === 0) return;
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: String(admin._id),
        title,
        message,
        link,
      })),
    );
  } catch (error) {
    console.error("Admin notification failed:", error);
  }
}
