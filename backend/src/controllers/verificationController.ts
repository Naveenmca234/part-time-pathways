import { Request, Response, NextFunction } from "express";
import { Booking } from "../models/Booking";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { demoFaceMatch } from "../utils/faceVerification";

export const verifyFaceForBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const booking = await Booking.findById(req.params.bookingId) as any;
  if (!booking) throw new AppError("Booking not found", 404);
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);

  const selfieUrl = String(req.body.selfieUrl || "").trim();
  if (!selfieUrl) throw new AppError("selfieUrl is required", 400);
  const worker = await User.findById(req.user.id);
  const result = demoFaceMatch({ profileImageUrl: worker?.profileImage || "", selfieUrl, livenessToken: req.body.livenessToken });

  booking.faceVerification = {
    selfieUrl,
    profileImageUrl: worker?.profileImage || "",
    matchScore: result.matchScore,
    livenessScore: result.livenessScore,
    verified: result.verified,
    verifiedAt: new Date(),
    method: "SELFIE_DEMO",
    warning: result.warning
  };
  await booking.save();

  res.json({ success: true, faceVerification: booking.faceVerification, note: "Demo-safe face verification. Replace utility with real approved ML service for production." });
});

export const manualFaceReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const booking = await Booking.findById(req.params.bookingId) as any;
  if (!booking) throw new AppError("Booking not found", 404);
  if (req.user.role !== "ADMIN" && String(booking.workGiverId) !== req.user.id) throw new AppError("Permission denied", 403);
  booking.faceVerification = {
    ...(booking.faceVerification || {}),
    verified: req.body.verified !== false,
    verifiedAt: new Date(),
    method: "MANUAL_ADMIN",
    warning: req.body.note || "Manually reviewed."
  };
  await booking.save();
  res.json({ success: true, faceVerification: booking.faceVerification });
});
