import { model, Schema } from "mongoose";

export const REQUEST_STATUS = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;
export const PAYMENT_STATUS = ["UNPAID", "PENDING", "PAID", "FAILED"] as const;

const itemSchema = new Schema({
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  categoryName: { type: String, required: true },
  pricePerKg: { type: Number, required: true, min: 0 },
  estimatedWeight: { type: Number, required: true, min: 0.1 },
  description: String,
  image: String,
  actualWeight: { type: Number, min: 0 },
  recyclableWeight: { type: Number, min: 0 },
  nonRecyclableWeight: { type: Number, min: 0 },
  recyclingCenter: { type: Schema.Types.ObjectId, ref: "RecyclingCenter" },
  processingNotes: String,
  processingStatus: {
    type: String,
    enum: ["PENDING", "PROCESSED"],
    default: "PENDING",
  },
});

const requestSchema = new Schema(
  {
    requestNumber: { type: String, required: true, unique: true },
    customerId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: String,
    items: { type: [itemSchema], required: true },
    address: { type: String, required: true },
    area: { type: Schema.Types.ObjectId, ref: "Area", required: true },
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true },
    instructions: String,
    operatorId: { type: String, index: true },
    operatorName: String,
    scheduledDate: Date,
    scheduledTimeSlot: String,
    collectionDate: Date,
    collectionProof: String,
    collectionNotes: String,
    estimatedFee: { type: Number, required: true },
    finalFee: Number,
    status: { type: String, enum: REQUEST_STATUS, default: "REQUESTED" },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: "UNPAID" },
    rejectionReason: String,
  },
  { timestamps: true },
);

export const CollectionRequest = model("CollectionRequest", requestSchema);
