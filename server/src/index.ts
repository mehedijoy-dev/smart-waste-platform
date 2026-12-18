import { connectDB } from "./config/db.js";
import "dotenv/config";
import cors from "cors";
import express from "express";
import { meRouter } from "./routes/me.routes.js";
import { uploadRouter } from "./routes/upload.routes.js";
const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use("/api", meRouter);
app.use("/api", uploadRouter);
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
