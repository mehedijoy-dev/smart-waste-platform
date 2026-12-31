import "dotenv/config";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { connectDB } from "./config/db.js";
import { adminAnalyticsRouter } from "./routes/admin-analytics.routes.js";
import { adminRequestRouter } from "./routes/admin-request.routes.js";
import { aiRouter } from "./routes/ai.routes.js";
import { adminAreaRouter, areaRouter } from "./routes/area.routes.js";
import {
  adminCategoryRouter,
  categoryRouter,
} from "./routes/category.routes.js";
import { meRouter } from "./routes/me.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { operatorRecyclingRouter } from "./routes/operator-recycling.routes.js";
import { operatorRequestRouter } from "./routes/operator-request.routes.js";
import { adminOperatorRouter } from "./routes/operator.routes.js";
import { paymentRouter } from "./routes/payment.routes.js";
import { customerRequestRouter } from "./routes/request.routes.js";
import { uploadRouter } from "./routes/upload.routes.js";

const app = express();
app.set("trust proxy", 1);
const port = process.env.PORT || 5000;

// one shared database connection, reused between requests (needed on Vercel)
let dbPromise: Promise<void> | null = null;
function ensureDb() {
  dbPromise ??= connectDB().catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use((_req, _res, next) => {
  ensureDb().then(() => next(), next);
});

// Stripe webhook needs the raw body before express.json() parses it
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.use("/api", meRouter);
app.use("/api", uploadRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/admin/categories", adminCategoryRouter);
app.use("/api/areas", areaRouter);
app.use("/api/admin/areas", adminAreaRouter);
app.use("/api/admin/operators", adminOperatorRouter);
app.use("/api/admin/analytics", adminAnalyticsRouter);
app.use("/api/requests", customerRequestRouter);
app.use("/api/admin/requests", adminRequestRouter);
app.use("/api/operator/requests", operatorRequestRouter);
app.use("/api/operator/recycling", operatorRecyclingRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/ai", aiRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// locally we start a listener, on Vercel the exported app is used
if (!process.env.VERCEL) {
  ensureDb()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Database connection failed:", error.message);
      process.exit(1);
    });
}

export default app;
