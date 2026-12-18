import type { UploadApiResponse } from "cloudinary";
import { Router } from "express";
import multer from "multer";
import { getCloudinary } from "../config/cloudinary.js";
import { verifyToken } from "../middleware/auth.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_FOLDERS = ["categories", "profiles", "waste", "proofs"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      cb(new Error("Only JPG, PNG or WEBP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

export const uploadRouter = Router();

uploadRouter.post("/upload", verifyToken, (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      const message =
        err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE"
          ? "Image must be 5MB or smaller"
          : err.message;
      return res.status(400).json({ success: false, message });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Image file is required" });
    }

    const folder = String(req.body.folder || "");
    if (!ALLOWED_FOLDERS.includes(folder)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid upload folder" });
    }

    try {
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        getCloudinary()
          .uploader.upload_stream(
            { folder: `smart-waste/${folder}`, resource_type: "image" },
            (error, uploaded) =>
              error || !uploaded ? reject(error) : resolve(uploaded),
          )
          .end(req.file!.buffer);
      });
      res.json({
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
      });
    } catch {
      res.status(500).json({ success: false, message: "Image upload failed" });
    }
  });
});
