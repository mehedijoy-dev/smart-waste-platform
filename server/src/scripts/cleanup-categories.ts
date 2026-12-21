import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Category } from "../models/Category.js";
import { CollectionRequest } from "../models/CollectionRequest.js";

const KEEP = ["Plastic", "Paper", "Glass", "Metal", "Organic", "E-waste"];

await connectDB();

const extra = await Category.find({ name: { $nin: KEEP } });
for (const category of extra) {
  const used = await CollectionRequest.exists({
    "items.category": category._id,
  });
  if (used) {
    await Category.updateOne(
      { _id: category._id },
      { $set: { isActive: false } },
    );
    console.log(`Deactivated (used in requests): ${category.name}`);
  } else {
    await Category.deleteOne({ _id: category._id });
    console.log(`Deleted: ${category.name}`);
  }
}

console.log(
  extra.length === 0
    ? "No extra categories found"
    : `Cleaned ${extra.length} categories`,
);
await mongoose.disconnect();
