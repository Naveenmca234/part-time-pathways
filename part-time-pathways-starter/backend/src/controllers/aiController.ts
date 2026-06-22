import { Request, Response, NextFunction } from "express";
import { Application } from "../models/Application";
import { Booking } from "../models/Booking";
import { Job } from "../models/Job";
import { Payment } from "../models/Payment";
import { Profile } from "../models/Profile";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { answerAssistant, calculateJobMatchScore } from "../utils/aiMatching";
import { buildDemandScore } from "../utils/forecast";

export const aiChat = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const totalEarnings = await Payment.aggregate([
    { $match: { workerId: req.user.id as any, status: "PAID" } },
    { $group: { _id: null, total: { $sum: "$amount" } } }
  ]);
  const reply = answerAssistant(String(req.body.message || ""), req.user.role, { totalEarnings: totalEarnings[0]?.total || 0 });
  res.json({ success: true, module: "AI_CHAT_ASSISTANT", ...reply });
});

export const smartJobRecommendations = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const profile = await Profile.findOne({ userId: req.user.id });
  const jobs = await Job.find({ status: "OPEN" }).sort({ createdAt: -1 }).limit(50);
  const recommendations = jobs
    .map((job: any) => ({ job, match: calculateJobMatchScore({ workerProfile: profile, job, trustScore: (profile as any)?.trustScore }) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 20);
  res.json({ success: true, recommendations });
});

export const rankWorkersForJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (String((job as any).workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  const applications = await Application.find({ jobId: job._id }).populate("workerId", "name email phone verified profileImage");
  const workerIds = applications.map((a: any) => a.workerId?._id).filter(Boolean);
  const profiles = await Profile.find({ userId: { $in: workerIds } });
  const latestBookings = await Booking.find({ workerId: { $in: workerIds } }).sort({ updatedAt: -1 }).limit(200);

  const ranked = applications.map((application: any) => {
    const worker = application.workerId;
    const profile = profiles.find((p: any) => String(p.userId) === String(worker?._id));
    const risky = latestBookings.find((b: any) => String(b.workerId) === String(worker?._id) && b.fraudRiskScore > 0);
    const match = calculateJobMatchScore({ workerProfile: profile, worker, job, trustScore: (profile as any)?.trustScore, fraudRiskScore: (risky as any)?.fraudRiskScore || 0 });
    return { applicationId: application._id, worker, profile, applicationStatus: application.status, match };
  }).sort((a, b) => b.match.score - a.match.score);

  res.json({ success: true, job, rankedWorkers: ranked });
});

export const demandForecast = asyncHandler(async (_req: Request, res: Response) => {
  const byCategory = await Job.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 }, averageAmount: { $avg: "$amount" } } },
    { $sort: { count: -1 } },
    { $limit: 8 }
  ]);
  const byLocation = await Job.aggregate([
    { $group: { _id: "$location", count: { $sum: 1 }, averageAmount: { $avg: "$amount" } } },
    { $sort: { count: -1 } },
    { $limit: 8 }
  ]);

  const forecast = byCategory.map((category: any) => {
    const location = byLocation[0] || { count: 1, _id: "Any Location" };
    const demand = buildDemandScore({ categoryCount: category.count, locationCount: location.count, averageAmount: category.averageAmount || 0 });
    return {
      category: category._id,
      suggestedLocation: location._id,
      averageAmount: Math.round(category.averageAmount || 0),
      demandScore: demand.score,
      label: demand.label,
      reason: `${category.count} jobs posted in ${category._id}; ${location._id} is currently active.`
    };
  });

  res.json({ success: true, forecast, byCategory, byLocation });
});
