import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    workGiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    commission: { type: Number, required: true },
    netAmount: { type: Number, default: 0 },
    grossAmount: { type: Number, default: 0 },
    invoiceNumber: { type: String, unique: true, sparse: true },
    invoiceStatus: { type: String, enum: ["DRAFT", "ISSUED", "PAID"], default: "ISSUED" },
    status: { type: String, enum: ["PENDING", "PAID", "FAILED"], default: "PENDING" },
    paymentMode: { type: String, enum: ["SIMULATED", "CASH", "UPI"], default: "SIMULATED" },
    invoiceMeta: {
      workerEarning: { type: Number, default: 0 },
      platformCommission: { type: Number, default: 0 },
      workGiverPaid: { type: Number, default: 0 },
      issuedAt: { type: Date, default: Date.now },
      workDurationText: { type: String, default: "" },
      locationVerified: { type: Boolean, default: false }
    }
  },
  { timestamps: true }
);

export const Payment = mongoose.model("Payment", paymentSchema);
