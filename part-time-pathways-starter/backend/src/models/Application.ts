import mongoose, { Schema } from "mongoose";

const applicationSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["APPLIED", "ACCEPTED", "REJECTED", "CANCELLED"],
      default: "APPLIED"
    },
    message: { type: String, default: "" },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, workerId: 1 }, { unique: true });

export const Application = mongoose.model("Application", applicationSchema);
