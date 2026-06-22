import { Request, Response } from "express";
import { Message } from "../models/Message";
import { Booking } from "../models/Booking";
import { Notification } from "../models/Notification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { writeAuditLog } from "../utils/audit";

const ensureBookingMember = async (bookingId: string, userId: string, role: string) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError("Booking not found", 404);
  const isMember = String(booking.workerId) === userId || String(booking.workGiverId) === userId || role === "ADMIN";
  if (!isMember) throw new AppError("Permission denied", 403);
  return booking;
};

export const listMessages = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const bookingId = String(req.params.bookingId);
  await ensureBookingMember(bookingId, req.user.id, req.user.role);
  const messages = await Message.find({ bookingId }).sort({ createdAt: 1 }).limit(200);
  res.json({ success: true, messages });
});

export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const booking = await ensureBookingMember(req.body.bookingId, req.user.id, req.user.role);
  const receiverId = String(req.body.receiverId || (String(booking.workerId) === req.user.id ? booking.workGiverId : booking.workerId));
  const messageText = String(req.body.message || "").trim();
  if (!messageText) throw new AppError("Message required", 400);
  const message = await Message.create({ bookingId: booking._id, senderId: req.user.id, receiverId, message: messageText, status: "DELIVERED" });
  await Notification.create({ userId: receiverId, title: "New chat message", message: messageText.slice(0, 80), type: "CHAT" });
  await writeAuditLog(req, { module: "CHAT", action: "MESSAGE_SENT", targetId: String(message._id), targetType: "Message" });
  res.status(201).json({ success: true, message });
});

export const unreadCount = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const count = await Message.countDocuments({ receiverId: req.user.id, status: { $ne: "READ" } });
  res.json({ success: true, unreadCount: count });
});

export const markBookingRead = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const bookingId = String(req.params.bookingId);
  await ensureBookingMember(bookingId, req.user.id, req.user.role);
  await Message.updateMany({ bookingId, receiverId: req.user.id, status: { $ne: "READ" } }, { status: "READ", readAt: new Date() });
  res.json({ success: true, message: "Chat marked as read" });
});
