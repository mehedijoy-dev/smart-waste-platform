import { Router } from "express";
import { requireRole, verifyToken } from "../middleware/auth.js";

export const meRouter = Router();

meRouter.get("/me", verifyToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

meRouter.get("/admin-ping", verifyToken, requireRole("admin"), (_req, res) => {
  res.json({ success: true, message: "Hello admin" });
});
