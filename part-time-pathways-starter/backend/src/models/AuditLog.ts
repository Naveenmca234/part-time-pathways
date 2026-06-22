import mongoose, { Schema } from "mongoose";

const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    actorRole: { type: String, default: "SYSTEM" },
    action: { type: String, required: true, trim: true },
    module: { type: String, required: true, trim: true },
    targetId: { type: String, default: "" },
    targetType: { type: String, default: "" },
    status: { type: String, enum: ["SUCCESS", "FAILED", "INFO"], default: "SUCCESS" },
    ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    requestId: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

auditLogSchema.index({ actorId: 1, createdAt: -1 });
auditLogSchema.index({ module: 1, action: 1, createdAt: -1 });
auditLogSchema.index({ status: 1, createdAt: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
