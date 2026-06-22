import mongoose, { Schema } from "mongoose";

const profileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    location: { type: String, default: "" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    bio: { type: String, default: "" },
    skills: [{ type: String }],
    interests: [{ type: String }],
    availability: {
      days: [{ type: String }],
      startTime: { type: String, default: "" },
      endTime: { type: String, default: "" }
    },
    rating: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    cancelledJobs: { type: Number, default: 0 },
    complaintCount: { type: Number, default: 0 },
    totalCheckIns: { type: Number, default: 0 },
    onTimeCheckIns: { type: Number, default: 0 },
    verificationScore: { type: Number, default: 40 },
    trustScore: { type: Number, default: 80 },
    expectedDailyWage: { type: Number, default: 0 },
    emergencyContact: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" }
    },
    documents: [{ name: String, url: String, status: { type: String, default: "PENDING" } }],
    badges: [{ skillName: String, level: String, issuedAt: Date }],
    referralCode: { type: String, default: "" },
    referredBy: { type: String, default: "" },
    referralPoints: { type: Number, default: 0 },
    subscriptionPlan: { type: String, enum: ["FREE", "PRO", "BUSINESS"], default: "FREE" },
    trainingProgress: [{ moduleId: String, title: String, status: { type: String, default: "PENDING" }, completedAt: Date }],
    certificates: [{ certificateId: String, title: String, issuedAt: Date, validUntil: Date, downloadUrl: String }]
  },
  { timestamps: true }
);

export const Profile = mongoose.model("Profile", profileSchema);
