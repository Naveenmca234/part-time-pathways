import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { ErrorLog } from "../models/ErrorLog";
import { env } from "../config/env";

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (error: Error | AppError, req: Request, res: Response, _next: NextFunction) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  void ErrorLog.create({ requestId: String(req.headers["x-request-id"] || ""), method: req.method, path: req.originalUrl, statusCode, message: error.message, stack: env.nodeEnv === "production" ? "" : error.stack || "", actorId: req.user?.id || null, ipAddress: req.ip, userAgent: String(req.headers["user-agent"] || "") }).catch(() => undefined);

  res.status(statusCode).json({
    success: false,
    message: error.message || "Something went wrong",
    stack: env.nodeEnv === "development" ? error.stack : undefined
  });
};
