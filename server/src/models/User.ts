import { model, Schema } from "mongoose";

const userSchema = new Schema({}, { strict: false, collection: "user" });

export const User = model("User", userSchema);
