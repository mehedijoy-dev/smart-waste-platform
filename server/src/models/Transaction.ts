import { model, Schema } from "mongoose";

const transactionSchema = new Schema(
  {
    transactionId: { type: String, required: true, unique: true },
    request: {
      type: Schema.Types.ObjectId,
      ref: "CollectionRequest",
      required: true,
    },
    requestNumber: { type: String, required: true },
    customerId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    method: String,
    status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED"],
      default: "PENDING",
    },
    valId: String,
    paidAt: Date,
  },
  { timestamps: true },
);

// ek request e ektar beshi successful payment hobe na
transactionSchema.index(
  { request: 1 },
  { unique: true, partialFilterExpression: { status: "PAID" } },
);

export const Transaction = model("Transaction", transactionSchema);
