import { Request, Response, NextFunction } from "express";
import { Booking } from "../models/Booking";
import { Job } from "../models/Job";
import { Payment } from "../models/Payment";
import { Notification } from "../models/Notification";
import { Profile } from "../models/Profile";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";
import { distanceInMeters, formatWorkDuration, parseGeo } from "../utils/geo";
import { calculateBookingFraudRisk } from "../utils/fraud";
import { calculateTrustScore } from "../utils/trust";
import { buildInvoiceMeta, generateInvoiceNumber } from "../utils/invoice";
import { buildQrPayload, buildWatermark, calculateRouteDistance, computeLiveWorkText, generateOtp } from "../utils/fieldIntelligence";

async function getBookingAndJob(bookingId: string) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError("Booking not found", 404);
  const job = await Job.findById((booking as any).jobId);
  if (!job) throw new AppError("Job not found", 404);
  return { booking: booking as any, job: job as any };
}

function verifyDistance(job: any, point: { latitude: number; longitude: number }, overrideRadius?: number) {
  if (!Number.isFinite(job.latitude) || !Number.isFinite(job.longitude)) {
    return { distance: null, verified: true, warning: "Job location coordinates not set by Work Giver" };
  }
  const distance = distanceInMeters(point, { latitude: job.latitude, longitude: job.longitude });
  const radius = Number(overrideRadius || job.allowedRadiusMeters || 500);
  const verified = distance <= radius;
  return {
    distance,
    verified,
    warning: verified ? "" : `Worker is ${distance}m away from assigned job location. Allowed radius is ${radius}m.`
  };
}

function requireParticipant(req: Request, booking: any) {
  if (!req.user) throw new AppError("Authentication required", 401);
  const uid = req.user.id;
  if (req.user.role === "ADMIN") return;
  if (String(booking.workerId) !== uid && String(booking.workGiverId) !== uid) {
    throw new AppError("Permission denied", 403);
  }
}

async function refreshRiskAndTrust(booking: any) {
  const fraud = await calculateBookingFraudRisk(booking);
  booking.fraudRiskScore = fraud.score;
  booking.fraudRiskLevel = fraud.level;
  booking.fraudReasons = fraud.reasons;

  const [workerTrust, giverTrust] = await Promise.all([
    calculateTrustScore(String(booking.workerId)),
    calculateTrustScore(String(booking.workGiverId))
  ]);
  booking.trustSnapshot = {
    workerTrustScore: workerTrust.trustScore,
    workGiverTrustScore: giverTrust.trustScore,
    calculatedAt: new Date()
  };
  await booking.save();
  return { fraud, workerTrust, giverTrust };
}

export const myBookings = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const filter = req.user.role === "WORKER" ? { workerId: req.user.id } : { workGiverId: req.user.id };
  const bookings = await Booking.find(filter)
    .sort({ createdAt: -1 })
    .populate("jobId")
    .populate("workerId", "name verified profileImage")
    .populate("workGiverId", "name verified profileImage");
  res.json({ success: true, bookings });
});

export const agreeToJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);
  booking.digitalAgreement = {
    ...(booking.digitalAgreement || {}),
    agreedByWorker: true,
    agreedAt: new Date(),
    termsVersion: "PTP-FIELD-V1"
  };
  booking.status = "AGREED";
  await booking.save();
  res.json({ success: true, booking, message: "Digital job agreement accepted." });
});

export const checkIn = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking, job } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);

  const geo = parseGeo(req.body);
  if (!geo) throw new AppError("latitude and longitude are required for location verified check-in", 400);

  const distanceResult = verifyDistance(job, geo, booking.geoFenceRadiusMeters);
  if (!distanceResult.verified && req.body.force !== true) {
    throw new AppError(distanceResult.warning, 422);
  }

  const capturedAt = new Date();
  const routePoint = {
    ...geo,
    accuracy: req.body.accuracy ?? null,
    capturedAt,
    distanceFromJobMeters: distanceResult.distance,
    insideFence: distanceResult.verified,
    event: "CHECK_IN"
  };

  booking.status = "CHECKED_IN";
  booking.checkInTime = capturedAt;
  booking.checkInLocation = routePoint;
  booking.lastLocation = routePoint;
  booking.routePoints.push(routePoint as any);
  booking.outsideFenceCount += distanceResult.verified ? 0 : 1;
  booking.locationVerified = distanceResult.verified;
  booking.locationWarning = distanceResult.warning;
  booking.geoFenceRadiusMeters = Number(job.allowedRadiusMeters || booking.geoFenceRadiusMeters || 500);
  await booking.save();

  await Profile.findOneAndUpdate({ userId: booking.workerId }, { $inc: { totalCheckIns: 1, onTimeCheckIns: distanceResult.verified ? 1 : 0 } });
  await Notification.create({
    userId: booking.workGiverId,
    title: "Worker Checked In",
    message: `Worker checked in for ${job.title}. Location ${distanceResult.verified ? "verified" : "needs review"}.`,
    type: "BOOKING"
  });

  const intelligence = await refreshRiskAndTrust(booking);
  res.json({ success: true, booking, location: { ...distanceResult, assignedLocation: job.location }, intelligence });
});

export const addRoutePoint = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking, job } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);
  if (!booking.checkInTime) throw new AppError("Check-in required before route tracking", 400);

  const geo = parseGeo(req.body);
  if (!geo) throw new AppError("latitude and longitude are required", 400);

  const distanceResult = verifyDistance(job, geo, booking.geoFenceRadiusMeters);
  const capturedAt = req.body.capturedAt ? new Date(req.body.capturedAt) : new Date();
  const point = {
    ...geo,
    accuracy: req.body.accuracy ?? null,
    capturedAt,
    distanceFromJobMeters: distanceResult.distance,
    insideFence: distanceResult.verified,
    speedKmph: req.body.speedKmph ?? null,
    event: req.body.event || "TRACK"
  };

  booking.routePoints.push(point as any);
  booking.lastLocation = point;
  booking.outsideFenceCount += distanceResult.verified ? 0 : 1;
  booking.distanceTravelledMeters = calculateRouteDistance(booking.routePoints as any);
  if (!distanceResult.verified) {
    booking.locationWarning = distanceResult.warning;
    booking.locationVerified = false;
  }
  await booking.save();

  res.status(201).json({
    success: true,
    point,
    insideFence: distanceResult.verified,
    distanceFromJobMeters: distanceResult.distance,
    outsideFenceCount: booking.outsideFenceCount,
    distanceTravelledMeters: booking.distanceTravelledMeters,
    liveWorkText: computeLiveWorkText(booking.checkInTime)
  });
});

export const addProofImage = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking, job } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);
  if (!req.body.imageUrl) throw new AppError("imageUrl is required. Upload image to Cloudinary/Supabase Storage first.", 400);

  const geo = parseGeo(req.body);
  if (!geo) throw new AppError("latitude and longitude are required for geo-tagged work proof", 400);

  const worker = await User.findById(booking.workerId).select("name");
  const distanceResult = verifyDistance(job, geo, booking.geoFenceRadiusMeters);
  const capturedAt = req.body.capturedAt ? new Date(req.body.capturedAt) : new Date();
  const watermarkText = buildWatermark({
    jobTitle: job.title,
    workerName: worker?.name,
    proofType: req.body.type || "DURING",
    latitude: geo.latitude,
    longitude: geo.longitude,
    address: geo.address,
    capturedAt,
    distance: distanceResult.distance
  });

  const proof = {
    imageUrl: req.body.imageUrl,
    type: req.body.type || "DURING",
    note: req.body.note || "",
    latitude: geo.latitude,
    longitude: geo.longitude,
    address: geo.address || "",
    accuracy: req.body.accuracy ?? null,
    capturedAt,
    distanceFromJobMeters: distanceResult.distance,
    geoTagText: watermarkText.replace(/\n/g, " | "),
    watermarkText,
    geoFenceStatus: distanceResult.verified ? "INSIDE" : "OUTSIDE",
    imageHash: req.body.imageHash || ""
  };

  booking.proofImages.push(proof as any);
  booking.proofImage = req.body.imageUrl;
  if (!distanceResult.verified) {
    booking.locationWarning = distanceResult.warning;
    booking.locationVerified = false;
  }
  await booking.save();
  const intelligence = await refreshRiskAndTrust(booking);

  res.status(201).json({ success: true, proof, booking, intelligence });
});

export const verifyProofImage = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);
  const proof = booking.proofImages.id(String(req.params.proofId));
  if (!proof) throw new AppError("Proof image not found", 404);
  proof.employerVerified = req.body.verified !== false;
  proof.employerNote = req.body.note || "Verified by Work Giver";
  await booking.save();
  res.json({ success: true, proof, booking });
});

export const checkOut = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking, job } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);
  if (!booking.checkInTime) throw new AppError("Worker must check in before checkout", 400);

  const geo = parseGeo(req.body);
  if (!geo) throw new AppError("latitude and longitude are required for location verified checkout", 400);

  const distanceResult = verifyDistance(job, geo, booking.geoFenceRadiusMeters);
  if (!distanceResult.verified && req.body.force !== true) {
    throw new AppError(distanceResult.warning, 422);
  }

  const checkOutTime = new Date();
  const totalWorkMinutes = Math.max(0, Math.round((checkOutTime.getTime() - new Date(booking.checkInTime).getTime()) / 60000));
  const routePoint = {
    ...geo,
    accuracy: req.body.accuracy ?? null,
    capturedAt: checkOutTime,
    distanceFromJobMeters: distanceResult.distance,
    insideFence: distanceResult.verified,
    event: "CHECK_OUT"
  };

  booking.status = "CHECKED_OUT";
  booking.checkOutTime = checkOutTime;
  booking.checkOutLocation = routePoint;
  booking.lastLocation = routePoint;
  booking.routePoints.push(routePoint as any);
  booking.outsideFenceCount += distanceResult.verified ? 0 : 1;
  booking.distanceTravelledMeters = calculateRouteDistance(booking.routePoints as any);
  booking.totalWorkMinutes = totalWorkMinutes;
  booking.totalWorkText = formatWorkDuration(totalWorkMinutes);
  booking.proofImage = req.body.proofImage || booking.proofImage || "";
  booking.locationVerified = booking.locationVerified && distanceResult.verified;
  booking.locationWarning = distanceResult.warning || booking.locationWarning;
  await booking.save();

  await Notification.create({
    userId: booking.workGiverId,
    title: "Worker Checked Out",
    message: `Worker spent ${booking.totalWorkText} on ${job.title}. Generate OTP/QR and verify completion before payment.`,
    type: "BOOKING"
  });

  const intelligence = await refreshRiskAndTrust(booking);
  res.json({ success: true, booking, location: { ...distanceResult, assignedLocation: job.location }, intelligence });
});

export const generateCompletionOtp = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workGiverId) !== req.user.id) throw new AppError("Permission denied", 403);
  if (!booking.checkOutTime) throw new AppError("Worker must checkout before completion OTP", 400);

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  booking.completionOtp = otp;
  booking.completionOtpExpiresAt = expiresAt;
  booking.completionQrPayload = buildQrPayload({ bookingId: String(booking._id), otp, expiresAt });
  await booking.save();

  await Notification.create({
    userId: booking.workerId,
    title: "Completion OTP Ready",
    message: "Ask the Work Giver for the OTP/QR to verify job completion.",
    type: "BOOKING"
  });

  res.json({ success: true, otp, expiresAt, qrPayload: booking.completionQrPayload, message: "Show this OTP/QR to the worker only after checking work proof." });
});

export const verifyCompletionOtp = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { booking } = await getBookingAndJob(String(req.params.id));
  if (String(booking.workerId) !== req.user.id) throw new AppError("Permission denied", 403);

  const submittedOtp = String(req.body.otp || "").trim();
  if (!submittedOtp && !req.body.qrPayload) throw new AppError("OTP or QR payload is required", 400);
  let otp = submittedOtp;
  if (!otp && req.body.qrPayload) {
    try {
      const parsed = JSON.parse(req.body.qrPayload);
      otp = String(parsed.otp || "");
    } catch {
      throw new AppError("Invalid QR payload", 400);
    }
  }

  if (!booking.completionOtp || !booking.completionOtpExpiresAt) throw new AppError("Completion OTP is not generated", 400);
  if (new Date(booking.completionOtpExpiresAt).getTime() < Date.now()) throw new AppError("Completion OTP expired", 400);
  if (otp !== booking.completionOtp) throw new AppError("Invalid completion OTP", 400);

  booking.status = "COMPLETION_VERIFIED";
  booking.completionVerifiedAt = new Date();
  booking.completionVerifiedBy = booking.workerId;
  booking.completionVerificationMethod = req.body.qrPayload ? "QR" : "OTP";
  await booking.save();
  const intelligence = await refreshRiskAndTrust(booking);

  await Notification.create({
    userId: booking.workGiverId,
    title: "Completion Verified",
    message: "Worker verified completion using OTP/QR. You can now release simulated payment.",
    type: "BOOKING"
  });

  res.json({ success: true, booking, intelligence });
});

export const getBookingIntelligence = asyncHandler(async (req: Request, res: Response) => {
  const { booking, job } = await getBookingAndJob(String(req.params.id));
  requireParticipant(req, booking);
  const intelligence = await refreshRiskAndTrust(booking);
  const liveWorkText = booking.status === "CHECKED_IN" ? computeLiveWorkText(booking.checkInTime) : booking.totalWorkText;
  res.json({
    success: true,
    booking,
    job,
    liveWorkText,
    geoFence: {
      radiusMeters: booking.geoFenceRadiusMeters,
      outsideFenceCount: booking.outsideFenceCount,
      distanceTravelledMeters: booking.distanceTravelledMeters,
      lastLocation: booking.lastLocation
    },
    intelligence
  });
});

export const completeBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const booking = await Booking.findById(String(req.params.id)) as any;
  if (!booking) throw new AppError("Booking not found", 404);
  if (String(booking.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  const job = await Job.findById(booking.jobId) as any;
  if (!job) throw new AppError("Job not found", 404);

  if (!booking.checkInTime || !booking.checkOutTime) {
    throw new AppError("Worker check-in and checkout are required before completion", 400);
  }
  if (booking.proofImages.length === 0 && !booking.proofImage) {
    throw new AppError("At least one geo-tagged work proof image is required", 400);
  }
  if (!booking.completionVerifiedAt && req.body.override !== true) {
    throw new AppError("Worker must verify completion using OTP/QR before payment. Admin/Work Giver override requires override=true and reason.", 400);
  }

  if (!booking.completionVerifiedAt && req.body.override === true) {
    booking.completionVerifiedAt = new Date();
    booking.completionVerificationMethod = req.user.role === "ADMIN" ? "ADMIN_OVERRIDE" : "OTP";
    booking.employerCompletionNote = req.body.reason || "Manual override after proof verification.";
  }

  const intelligence = await refreshRiskAndTrust(booking);
  if (intelligence.fraud.level === "HIGH" && req.body.override !== true) {
    throw new AppError("High fraud risk detected. Admin/Work Giver must review and override manually before payment.", 422);
  }

  booking.status = "PAID";
  booking.completedAt = new Date();

  const commission = Math.round((Number(job.amount) * env.commissionPercentage) / 100);
  const invoiceNumber = generateInvoiceNumber();
  const invoiceMeta = buildInvoiceMeta({
    amount: Number(job.amount),
    commission,
    workDurationText: booking.totalWorkText,
    locationVerified: booking.locationVerified
  });

  const payment = await Payment.create({
    bookingId: booking._id,
    workerId: booking.workerId,
    workGiverId: booking.workGiverId,
    amount: job.amount,
    commission,
    netAmount: job.amount,
    grossAmount: job.amount + commission,
    invoiceNumber,
    invoiceStatus: "PAID",
    status: "PAID",
    paymentMode: "SIMULATED",
    invoiceMeta
  });

  booking.invoiceId = invoiceNumber;
  await booking.save();

  await Profile.findOneAndUpdate({ userId: booking.workerId }, { $inc: { completedJobs: 1 } });
  const [workerTrust, giverTrust] = await Promise.all([calculateTrustScore(String(booking.workerId)), calculateTrustScore(String(booking.workGiverId))]);

  await Notification.create({
    userId: booking.workerId,
    title: "Payment Received",
    message: `You received ₹${job.amount} for ${job.title}. Work time: ${booking.totalWorkText}. Invoice: ${invoiceNumber}.`,
    type: "PAYMENT"
  });

  res.json({ success: true, booking, payment, invoice: { invoiceNumber, ...invoiceMeta }, trust: { workerTrust, giverTrust }, intelligence });
});
