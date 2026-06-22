import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { AppError } from "../utils/AppError";

const memoryHits = new Map<string, { count: number; resetAt: number }>();

export const requestId = (req: Request, res: Response, next: NextFunction) => {
  const existing = req.headers["x-request-id"];
  const id = typeof existing === "string" ? existing : crypto.randomBytes(8).toString("hex");
  req.headers["x-request-id"] = id;
  res.setHeader("x-request-id", id);
  next();
};

export const basicRateLimit = (limit = 160, windowMs = 15 * 60 * 1000) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path.split("/").slice(0, 3).join("/")}`;
    const now = Date.now();
    const item = memoryHits.get(key) || { count: 0, resetAt: now + windowMs };
    if (item.resetAt < now) {
      item.count = 0;
      item.resetAt = now + windowMs;
    }
    item.count += 1;
    memoryHits.set(key, item);
    if (item.count > limit) return next(new AppError("Too many requests. Please try again later.", 429));
    next();
  };
};

const cleanString = (value: string) => value.replace(/<script/gi, "&lt;script").replace(/javascript:/gi, "");

export const sanitizeBody = (req: Request, _res: Response, next: NextFunction) => {
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") return cleanString(value.trim());
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
        if (!k.startsWith("$")) out[k] = walk(v);
      });
      return out;
    }
    return value;
  };
  if (req.body) req.body = walk(req.body) as any;
  next();
};
