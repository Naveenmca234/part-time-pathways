import { Request, Response, NextFunction } from "express";
import { SafetyAlert } from "../models/SafetyAlert";
import { Booking } from "../models/Booking";
import { Notification } from "../models/Notification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { parseGeo } from "../utils/geo";

export const createSafetyAlert = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const geo = parseGeo(req.body) || { latitude: null, longitude: null, address: req.body.address || "" } as any;
  let booking: any = null;
  if (req.body.bookingId) booking = await Booking.findById(req.body.bookingId);

  const alert = await SafetyAlert.create({
    bookingId: req.body.bookingId || null,
    workerId: req.user.id,
    workGiverId: booking?.workGiverId || null,
    type: req.body.type || "SOS",
    message: req.body.message || "Worker triggered emergency SOS from field job.",
    latitude: geo.latitude,
    longitude: geo.longitude,
    address: geo.address || "",
    status: "OPEN"
  });

  if (booking) {
    booking.routePoints.push({ ...geo, capturedAt: new Date(), event: "SOS" } as any);
    await booking.save();
    await Notification.create({ userId: booking.workGiverId, title: "Worker Safety Alert", message: alert.message, type: "SAFETY" });
  }

  res.status(201).json({ success: true, alert });
});

export const mySafetyAlerts = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const filter = req.user.role === "ADMIN" ? {} : { workerId: req.user.id };
  const alerts = await SafetyAlert.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, alerts });
});

export const resolveSafetyAlert = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== "ADMIN") return next(new AppError("Admin access required", 403));
  const alert = await SafetyAlert.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status || "RESOLVED", adminNote: req.body.adminNote || "Handled by admin.", resolvedAt: new Date() },
    { new: true }
  );
  if (!alert) throw new AppError("Safety alert not found", 404);
  res.json({ success: true, alert });
});
