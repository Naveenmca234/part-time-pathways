import mongoose, { Schema } from "mongoose";

const skillBadgeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    skillName: { type: String, required: true },
    level: { type: String, enum: ["BEGINNER", "INTERMEDIATE", "EXPERT"], default: "BEGINNER" },
    score: { type: Number, default: 0 },
    badgeTitle: { type: String, required: true },
    status: { type: String, enum: ["ACTIVE", "EXPIRED", "REVOKED"], default: "ACTIVE" },
    issuedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);

skillBadgeSchema.index({ userId: 1, skillName: 1 }, { unique: true });

export const SkillBadge = mongoose.model("SkillBadge", skillBadgeSchema);
