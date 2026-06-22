import mongoose, { Schema } from "mongoose";

const otpVerificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, enum: ["PASSWORD_RESET", "EMAIL_VERIFY", "PHONE_VERIFY"], default: "PASSWORD_RESET" },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 }
  },
  { timestamps: true }
);

otpVerificationSchema.index({ email: 1, purpose: 1, createdAt: -1 });
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpVerification = mongoose.model("OtpVerification", otpVerificationSchema);
