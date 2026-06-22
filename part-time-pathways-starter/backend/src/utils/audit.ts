import { Request } from "express";
import { AuditLog } from "../models/AuditLog";

export const writeAuditLog = async (
  req: Request | null,
  data: { action: string; module: string; targetId?: string; targetType?: string; status?: "SUCCESS" | "FAILED" | "INFO"; metadata?: Record<string, unknown> }
) => {
  try {
    await AuditLog.create({
      actorId: req?.user?.id || null,
      actorRole: req?.user?.role || "SYSTEM",
      action: data.action,
      module: data.module,
      targetId: data.targetId || "",
      targetType: data.targetType || "",
      status: data.status || "SUCCESS",
      ipAddress: req?.ip || "",
      userAgent: String(req?.headers?.["user-agent"] || ""),
      requestId: String(req?.headers?.["x-request-id"] || ""),
      metadata: data.metadata || {}
    });
  } catch (_error) {
    // Audit logging must never break the user flow.
  }
};
