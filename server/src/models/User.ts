import { model, Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: String,
    email: String,
    phone: String,
    image: String,
    role: String,
    isActive: Boolean,
  },
  { strict: false, collection: "user" },
);

export const User = model("User", userSchema);
