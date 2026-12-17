import { model, Schema } from "mongoose";

const areaSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

areaSchema.index({ name: 1, city: 1 }, { unique: true });

export const Area = model("Area", areaSchema);
