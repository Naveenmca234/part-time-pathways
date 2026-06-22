import mongoose, { Schema, InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["WORKER", "WORK_GIVER", "ADMIN"], required: true },
    profileImage: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ["ACTIVE", "BLOCKED"], default: "ACTIVE" },
    refreshTokenHash: { type: String, default: "" },
    lastLoginAt: { type: Date, default: null },
    lastPasswordResetAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema>;
export const User = mongoose.model("User", userSchema);
