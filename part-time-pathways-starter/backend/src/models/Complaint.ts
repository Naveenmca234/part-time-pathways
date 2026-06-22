import mongoose, { Schema } from "mongoose";

const complaintSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    raisedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    againstUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["OPEN", "IN_REVIEW", "RESOLVED", "REJECTED"], default: "OPEN" },
    adminReply: { type: String, default: "" }
  },
  { timestamps: true }
);

export const Complaint = mongoose.model("Complaint", complaintSchema);
