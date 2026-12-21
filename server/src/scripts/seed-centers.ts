import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { RecyclingCenter } from "../models/RecyclingCenter.js";

const centers = [
  { name: "GreenCycle Plastic Recycling", address: "Tejgaon, Dhaka" },
  { name: "EcoPaper Mills", address: "Agrabad, Chattogram" },
  { name: "MetalWorks Recovery", address: "Gazipur Sadar, Gazipur" },
  { name: "Glass Renew Center", address: "Savar, Dhaka" },
];

await connectDB();
for (const center of centers) {
  await RecyclingCenter.updateOne(
    { name: center.name },
    { $setOnInsert: { ...center, isActive: true } },
    { upsert: true },
  );
}
console.log(`Seeded ${centers.length} recycling centers`);
await mongoose.disconnect();
