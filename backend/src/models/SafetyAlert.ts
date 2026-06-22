import mongoose, { Schema } from "mongoose";

const safetyAlertSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", default: null },
    workerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    workGiverId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, enum: ["SOS", "UNSAFE_LOCATION", "PAYMENT_ISSUE", "BEHAVIOUR", "OTHER"], default: "SOS" },
    message: { type: String, default: "Worker requested emergency support." },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    address: { type: String, default: "" },
    status: { type: String, enum: ["OPEN", "ACKNOWLEDGED", "RESOLVED"], default: "OPEN" },
    adminNote: { type: String, default: "" },
    resolvedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

safetyAlertSchema.index({ status: 1, createdAt: -1 });

export const SafetyAlert = mongoose.model("SafetyAlert", safetyAlertSchema);
