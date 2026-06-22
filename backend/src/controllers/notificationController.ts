import { Request, Response, NextFunction } from "express";
import { Notification } from "../models/Notification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

export const listNotifications = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100);
  const unreadCount = await Notification.countDocuments({ userId: req.user.id, read: false });
  res.json({ success: true, unreadCount, notifications });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { read: true },
    { new: true }
  );
  if (!notification) throw new AppError("Notification not found", 404);
  res.json({ success: true, notification });
});

export const markAllNotificationsRead = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
  res.json({ success: true, message: "All notifications marked as read" });
});

export const notificationStream = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendSnapshot = async () => {
    const latest = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(5);
    const unreadCount = await Notification.countDocuments({ userId: req.user!.id, read: false });
    res.write(`event: notifications\n`);
    res.write(`data: ${JSON.stringify({ unreadCount, latest })}\n\n`);
  };

  await sendSnapshot();
  const timer = setInterval(() => { sendSnapshot().catch(() => undefined); }, 15000);
  req.on("close", () => clearInterval(timer));
});
