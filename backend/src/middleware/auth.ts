import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";

export const protect = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError("Authorization token missing", 401));
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id: string; role: "WORKER" | "WORK_GIVER" | "ADMIN" };
    const user = await User.findById(decoded.id).select("role status");
    if (!user) return next(new AppError("User not found", 401));
    if (user.status === "BLOCKED") return next(new AppError("Your account is blocked", 403));
    req.user = { id: String(user._id), role: user.role as "WORKER" | "WORK_GIVER" | "ADMIN" };
    next();
  } catch (_error) {
    next(new AppError("Invalid or expired token", 401));
  }
};

export const requireRoles = (...roles: Array<"WORKER" | "WORK_GIVER" | "ADMIN">) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError("Authentication required", 401));
    if (!roles.includes(req.user.role)) return next(new AppError("Permission denied", 403));
    next();
  };
};
