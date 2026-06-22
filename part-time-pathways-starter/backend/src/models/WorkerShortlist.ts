import mongoose, { Schema } from "mongoose";

const workerShortlistSchema = new Schema(
  {
    workGiverId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", default: null },
    note: { type: String, default: "" },
    tags: { type: [String], default: [] },
    priority: { type: String, enum: ["NORMAL", "HIGH", "FAVORITE"], default: "NORMAL" }
  },
  { timestamps: true }
);

workerShortlistSchema.index({ workGiverId: 1, workerId: 1, jobId: 1 }, { unique: true });

export const WorkerShortlist = mongoose.model("WorkerShortlist", workerShortlistSchema);
