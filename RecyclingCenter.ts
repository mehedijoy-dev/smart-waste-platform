import { model, Schema } from "mongoose";

const centerSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    address: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const RecyclingCenter = model("RecyclingCenter", centerSchema);
