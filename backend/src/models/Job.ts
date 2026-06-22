import mongoose, { Schema } from "mongoose";

const jobSchema = new Schema(
  {
    workGiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    allowedRadiusMeters: { type: Number, default: 500 },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    requiredWorkers: { type: Number, required: true, min: 1 },
    filledWorkers: { type: Number, default: 0 },
    status: { type: String, enum: ["OPEN", "CLOSED", "CANCELLED", "COMPLETED"], default: "OPEN" }
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", category: "text", location: "text" });
jobSchema.index({ latitude: 1, longitude: 1 });

export const Job = mongoose.model("Job", jobSchema);
