import { Request, Response, NextFunction } from "express";
import { Complaint } from "../models/Complaint";
import { Booking } from "../models/Booking";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

export const createComplaint = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { bookingId, againstUserId, reason, description } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError("Booking not found", 404);

  const isPartOfBooking = [String(booking.workerId), String(booking.workGiverId)].includes(req.user.id);
  if (!isPartOfBooking) throw new AppError("Permission denied", 403);

  const complaint = await Complaint.create({
    bookingId,
    raisedBy: req.user.id,
    againstUserId,
    reason,
    description
  });
  res.status(201).json({ success: true, complaint });
});

export const myComplaints = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const complaints = await Complaint.find({ raisedBy: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, complaints });
});

export const allComplaints = asyncHandler(async (_req: Request, res: Response) => {
  const complaints = await Complaint.find().sort({ createdAt: -1 }).populate("raisedBy againstUserId", "name email role");
  res.json({ success: true, complaints });
});

export const replyComplaint = asyncHandler(async (req: Request, res: Response) => {
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { adminReply: req.body.adminReply, status: req.body.status || "RESOLVED" },
    { new: true }
  );
  if (!complaint) throw new AppError("Complaint not found", 404);
  res.json({ success: true, complaint });
});
