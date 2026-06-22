import { Request, Response } from "express";
import { User } from "../models/User";
import { Job } from "../models/Job";
import { Booking } from "../models/Booking";
import { Payment } from "../models/Payment";
import { Complaint } from "../models/Complaint";
import { Profile } from "../models/Profile";
import { SafetyAlert } from "../models/SafetyAlert";
import { AuditLog } from "../models/AuditLog";
import { ErrorLog } from "../models/ErrorLog";
import { UploadAsset } from "../models/UploadAsset";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { createSimplePdf } from "../utils/simplePdf";

export const dashboard = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, workers, workGivers, totalJobs, totalBookings, pendingComplaints, activeFieldJobs, highRiskBookings, openSafetyAlerts] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "WORKER" }),
    User.countDocuments({ role: "WORK_GIVER" }),
    Job.countDocuments(),
    Booking.countDocuments(),
    Complaint.countDocuments({ status: { $in: ["OPEN", "IN_REVIEW"] } }),
    Booking.countDocuments({ status: "CHECKED_IN" }),
    Booking.countDocuments({ fraudRiskLevel: "HIGH" }),
    SafetyAlert.countDocuments({ status: "OPEN" })
  ]);

  const revenueResult = await Payment.aggregate([
    { $match: { status: "PAID" } },
    { $group: { _id: null, totalRevenue: { $sum: "$commission" }, totalPayments: { $sum: "$amount" }, gross: { $sum: "$grossAmount" } } }
  ]);

  const topCategories = await Job.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  const topLocations = await Job.aggregate([
    { $group: { _id: "$location", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      workers,
      workGivers,
      totalJobs,
      totalBookings,
      pendingComplaints,
      activeFieldJobs,
      highRiskBookings,
      openSafetyAlerts,
      totalRevenue: revenueResult[0]?.totalRevenue || 0,
      totalPayments: revenueResult[0]?.totalPayments || 0,
      grossCollection: revenueResult[0]?.gross || 0
    },
    topCategories,
    topLocations
  });
});

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ success: true, users });
});

export const updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body;
  if (!["ACTIVE", "BLOCKED"].includes(status)) throw new AppError("Invalid status", 400);
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select("-passwordHash");
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, user });
});

export const liveMapDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const active = await Booking.find({ status: { $in: ["CHECKED_IN", "CHECKED_OUT", "COMPLETION_VERIFIED"] } })
    .populate("jobId", "title location latitude longitude allowedRadiusMeters amount")
    .populate("workerId", "name phone verified profileImage")
    .populate("workGiverId", "name phone verified profileImage")
    .sort({ updatedAt: -1 })
    .limit(50);

  res.json({
    success: true,
    activeJobs: active.map((booking: any) => ({
      bookingId: booking._id,
      status: booking.status,
      worker: booking.workerId,
      workGiver: booking.workGiverId,
      job: booking.jobId,
      lastLocation: booking.lastLocation,
      checkInLocation: booking.checkInLocation,
      checkOutLocation: booking.checkOutLocation,
      geoFenceRadiusMeters: booking.geoFenceRadiusMeters,
      outsideFenceCount: booking.outsideFenceCount,
      totalWorkText: booking.totalWorkText,
      fraudRiskLevel: booking.fraudRiskLevel,
      fraudRiskScore: booking.fraudRiskScore
    }))
  });
});

export const fraudDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const riskyBookings = await Booking.find({ fraudRiskLevel: { $in: ["MEDIUM", "HIGH"] } })
    .populate("jobId", "title location amount")
    .populate("workerId", "name phone verified")
    .populate("workGiverId", "name phone verified")
    .sort({ fraudRiskScore: -1, updatedAt: -1 })
    .limit(50);

  const riskSummary = await Booking.aggregate([
    { $group: { _id: "$fraudRiskLevel", count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  res.json({ success: true, riskSummary, riskyBookings });
});

export const trustLeaderboard = asyncHandler(async (_req: Request, res: Response) => {
  const profiles = await Profile.find()
    .populate("userId", "name role verified profileImage")
    .sort({ trustScore: -1 })
    .limit(25);
  res.json({ success: true, profiles });
});

export const exportReport = asyncHandler(async (req: Request, res: Response) => {
  const type = String(req.query.type || "bookings");
  if (type === "payments") {
    const payments = await Payment.find().populate("bookingId").sort({ createdAt: -1 }).limit(500);
    const csv = ["invoiceNumber,amount,commission,grossAmount,status,paymentMode,createdAt"];
    payments.forEach((p: any) => csv.push([p.invoiceNumber, p.amount, p.commission, p.grossAmount, p.status, p.paymentMode, p.createdAt?.toISOString()].join(",")));
    res.header("Content-Type", "text/csv");
    res.attachment("payments-report.csv");
    return res.send(csv.join("\n"));
  }

  const bookings = await Booking.find().populate("jobId", "title location").sort({ createdAt: -1 }).limit(500);
  const csv = ["bookingId,job,status,totalWorkText,locationVerified,fraudRiskLevel,fraudRiskScore,invoiceId"];
  bookings.forEach((b: any) => csv.push([b._id, b.jobId?.title || "", b.status, b.totalWorkText, b.locationVerified, b.fraudRiskLevel, b.fraudRiskScore, b.invoiceId].join(",")));
  res.header("Content-Type", "text/csv");
  res.attachment("bookings-report.csv");
  return res.send(csv.join("\n"));
});


export const reviewDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const [users, jobs, bookings, geoVerified, highRisk, faceReview, pendingProofs, pendingComplaints, sosOpen, payments] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ locationVerified: true }),
    Booking.countDocuments({ fraudRiskLevel: "HIGH" }),
    Booking.countDocuments({ "faceVerification.verified": false, "faceVerification.selfieUrl": { $ne: "" } }),
    Booking.countDocuments({ proofImages: { $elemMatch: { employerVerified: false } } }),
    Complaint.countDocuments({ status: { $in: ["OPEN", "IN_REVIEW"] } }),
    SafetyAlert.countDocuments({ status: "OPEN" }),
    Payment.aggregate([{ $match: { status: "PAID" } }, { $group: { _id: null, amount: { $sum: "$amount" }, commission: { $sum: "$commission" } } }])
  ]);
  const geoRate = bookings ? Math.round((geoVerified / bookings) * 100) : 0;
  res.json({
    success: true,
    review: {
      users,
      jobs,
      bookings,
      geoVerified,
      geoRate,
      highRisk,
      faceReview,
      pendingProofs,
      pendingComplaints,
      sosOpen,
      totalPaid: payments[0]?.amount || 0,
      commission: payments[0]?.commission || 0,
      vivaHighlights: ["AI recommendation", "Geo-fence attendance", "Geo-tag proof", "Trust score", "Fraud detection", "Offline sync", "PDF report"]
    }
  });
});

export const verificationQueue = asyncHandler(async (_req: Request, res: Response) => {
  const [unverifiedUsers, documentProfiles, proofBookings, faceBookings, complaints] = await Promise.all([
    User.find({ verified: false }).select("name email phone role verified createdAt").sort({ createdAt: -1 }).limit(50),
    Profile.find({ documents: { $elemMatch: { status: "PENDING" } } }).populate("userId", "name role phone verified").limit(50),
    Booking.find({ proofImages: { $elemMatch: { employerVerified: false } } }).populate("jobId", "title location").populate("workerId", "name phone").limit(50),
    Booking.find({ "faceVerification.verified": false, "faceVerification.selfieUrl": { $ne: "" } }).populate("workerId", "name phone profileImage").populate("jobId", "title location").limit(50),
    Complaint.find({ status: { $in: ["OPEN", "IN_REVIEW"] } }).populate("raisedBy", "name role phone").populate("againstUserId", "name role phone").limit(50)
  ]);
  res.json({ success: true, queue: { unverifiedUsers, documentProfiles, proofBookings, faceBookings, complaints } });
});

export const summaryReportPdf = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, totalJobs, totalBookings, highRisk, safetyAlerts, complaints] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ fraudRiskLevel: "HIGH" }),
    SafetyAlert.countDocuments({ status: "OPEN" }),
    Complaint.countDocuments({ status: { $in: ["OPEN", "IN_REVIEW"] } })
  ]);
  const revenue = await Payment.aggregate([{ $match: { status: "PAID" } }, { $group: { _id: null, paid: { $sum: "$amount" }, commission: { $sum: "$commission" } } }]);
  const lines = [
    `Generated: ${new Date().toLocaleString("en-IN")}`,
    `Total Users: ${totalUsers}`,
    `Total Jobs: ${totalJobs}`,
    `Total Bookings: ${totalBookings}`,
    `High Risk Bookings: ${highRisk}`,
    `Open SOS Alerts: ${safetyAlerts}`,
    `Pending Complaints: ${complaints}`,
    `Total Worker Payments: INR ${revenue[0]?.paid || 0}`,
    `Platform Commission: INR ${revenue[0]?.commission || 0}`,
    "Included Modules: AI matching, geo-fencing, face verification, offline sync, trust score, fraud analytics, PDF contracts, admin verification queue."
  ];
  const pdf = createSimplePdf("Part Time Pathways - Admin Summary Report", lines);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=ptp-admin-summary-report.pdf");
  res.send(pdf);
});


export const auditLogs = asyncHandler(async (req: Request, res: Response) => {
  const moduleName = String(req.query.module || "");
  const query = moduleName ? { module: moduleName } : {};
  const logs = await AuditLog.find(query).populate("actorId", "name email role").sort({ createdAt: -1 }).limit(150);
  res.json({ success: true, logs });
});

export const errorLogs = asyncHandler(async (_req: Request, res: Response) => {
  const logs = await ErrorLog.find().populate("actorId", "name email role").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, logs });
});

export const storageReviewQueue = asyncHandler(async (_req: Request, res: Response) => {
  const assets = await UploadAsset.find({ status: "PENDING" }).populate("uploadedBy", "name email role phone").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, assets });
});
