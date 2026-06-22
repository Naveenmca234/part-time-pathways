import mongoose, { Schema } from "mongoose";

const errorLogSchema = new Schema(
  {
    requestId: { type: String, default: "" },
    method: { type: String, default: "" },
    path: { type: String, default: "" },
    statusCode: { type: Number, default: 500 },
    message: { type: String, default: "" },
    stack: { type: String, default: "" },
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" }
  },
  { timestamps: true }
);

errorLogSchema.index({ createdAt: -1 });
errorLogSchema.index({ statusCode: 1, createdAt: -1 });

export const ErrorLog = mongoose.model("ErrorLog", errorLogSchema);
