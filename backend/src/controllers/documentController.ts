import { Request, Response, NextFunction } from "express";
import { Booking } from "../models/Booking";
import { Job } from "../models/Job";
import { Payment } from "../models/Payment";
import { Profile } from "../models/Profile";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { createSimplePdf } from "../utils/simplePdf";

function sendPdf(res: Response, filename: string, buffer: Buffer) {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=\"${filename}\"`);
  res.send(buffer);
}

export const bookingContractPdf = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const booking = await Booking.findById(req.params.bookingId).populate("workerId", "name email phone").populate("workGiverId", "name email phone") as any;
  if (!booking) throw new AppError("Booking not found", 404);
  if (req.user.role !== "ADMIN" && String(booking.workerId?._id || booking.workerId) !== req.user.id && String(booking.workGiverId?._id || booking.workGiverId) !== req.user.id) {
    throw new AppError("Permission denied", 403);
  }
  const job = await Job.findById(booking.jobId) as any;
  if (!job) throw new AppError("Job not found", 404);
  const contractNumber = booking.contract?.contractNumber || `PTP-CON-${new Date().getFullYear()}-${String(booking._id).slice(-6).toUpperCase()}`;
  booking.contract = {
    ...(booking.contract || {}),
    contractNumber,
    status: booking.digitalAgreement?.agreedByWorker ? "SIGNED" : "ISSUED",
    pdfGeneratedAt: new Date(),
    terms: [
      "Worker must work at assigned location only.",
      "Geo-fence check-in, route tracking, and geo-tag proof are required.",
      "Work Giver releases simulated payment after OTP/QR completion verification.",
      "Unsafe work can be reported using SOS and complaint modules."
    ]
  };
  await booking.save();
  const lines = [
    `Contract No: ${contractNumber}`,
    `Project: Part Time Pathways`,
    `Job: ${job.title}`,
    `Category: ${job.category}`,
    `Location: ${job.location}`,
    `Date/Time: ${job.date} | ${job.startTime} - ${job.endTime}`,
    `Worker: ${booking.workerId?.name || booking.workerId}`,
    `Work Giver: ${booking.workGiverId?.name || booking.workGiverId}`,
    `Amount: INR ${job.amount}`,
    `Status: ${booking.status}`,
    `Geo-fence Radius: ${booking.geoFenceRadiusMeters || job.allowedRadiusMeters || 500} meters`,
    `Agreement: ${booking.digitalAgreement?.agreedByWorker ? "Worker accepted digital terms" : "Pending worker acceptance"}`,
    "Terms:",
    ...(booking.contract.terms || [])
  ];
  sendPdf(res, `${contractNumber}.pdf`, createSimplePdf("Part Time Pathways - Digital Job Contract", lines));
});

export const workerCertificatePdf = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const userId = req.params.userId || req.user.id;
  if (req.user.role !== "ADMIN" && userId !== req.user.id) throw new AppError("Permission denied", 403);
  const user = await User.findById(userId).select("name email phone verified role") as any;
  if (!user) throw new AppError("User not found", 404);
  const profile = await Profile.findOne({ userId }) as any;
  const completed = await Booking.countDocuments({ workerId: userId, status: { $in: ["COMPLETED", "PAID"] } });
  const paid = await Payment.aggregate([{ $match: { workerId: user._id, status: "PAID" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]);
  const certificateId = `PTP-CERT-${String(user._id).slice(-6).toUpperCase()}`;
  if (profile) {
    const exists = (profile.certificates || []).some((c: any) => c.certificateId === certificateId);
    if (!exists) {
      profile.certificates.push({ certificateId, title: "Verified Part-Time Work Experience", issuedAt: new Date(), validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), downloadUrl: `/api/documents/certificates/${user._id}.pdf` });
      await profile.save();
    }
  }
  const lines = [
    `Certificate ID: ${certificateId}`,
    `This certifies that ${user.name} has participated in verified part-time work through Part Time Pathways.`,
    `Role: ${user.role}`,
    `Verified Profile: ${user.verified ? "Yes" : "No"}`,
    `Completed Jobs: ${completed}`,
    `Trust Score: ${profile?.trustScore || 80}/100`,
    `Rating: ${profile?.rating || 0}`,
    `Top Skills: ${(profile?.skills || []).join(", ") || "General Work"}`,
    `Total Paid Earnings: INR ${paid[0]?.total || 0}`,
    `Issued Date: ${new Date().toLocaleDateString("en-IN")}`
  ];
  sendPdf(res, `${certificateId}.pdf`, createSimplePdf("Part Time Pathways - Worker Experience Certificate", lines));
});
