import { Request, Response, NextFunction } from "express";
import { Job } from "../models/Job";
import { Profile } from "../models/Profile";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { jobSchema } from "../validators/jobValidators";

const calculateMatchScore = (job: any, profile: any) => {
  let score = 40;
  const skills = (profile?.skills || []).map((s: string) => s.toLowerCase());
  const interests = (profile?.interests || []).map((s: string) => s.toLowerCase());
  const category = String(job.category || "").toLowerCase();
  const location = String(profile?.location || "").toLowerCase();

  if (skills.includes(category)) score += 30;
  if (interests.includes(category)) score += 20;
  if (location && String(job.location).toLowerCase().includes(location)) score += 10;
  return Math.min(score, 98);
};

export const createJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const data = jobSchema.parse(req.body);
  const job = await Job.create({ ...data, workGiverId: req.user.id });
  res.status(201).json({ success: true, job });
});

export const listJobs = asyncHandler(async (req: Request, res: Response) => {
  const { q, category, location, minAmount, maxAmount, status = "OPEN" } = req.query;
  const filter: any = { status };
  if (q) filter.$text = { $search: String(q) };
  if (category) filter.category = String(category);
  if (location) filter.location = { $regex: String(location), $options: "i" };
  if (minAmount || maxAmount) {
    filter.amount = {};
    if (minAmount) filter.amount.$gte = Number(minAmount);
    if (maxAmount) filter.amount.$lte = Number(maxAmount);
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 }).populate("workGiverId", "name verified profileImage");
  res.json({ success: true, count: jobs.length, jobs });
});

export const recommendedJobs = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const profile = await Profile.findOne({ userId: req.user.id });
  const jobs = await Job.find({ status: "OPEN" }).sort({ createdAt: -1 }).limit(30);
  const scored = jobs
    .map((job) => ({ ...job.toObject(), matchScore: calculateMatchScore(job, profile) }))
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({ success: true, jobs: scored });
});

export const getJob = asyncHandler(async (req: Request, res: Response) => {
  const job = await Job.findById(req.params.id).populate("workGiverId", "name verified profileImage");
  if (!job) throw new AppError("Job not found", 404);
  res.json({ success: true, job });
});

export const updateJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  Object.assign(job, req.body);
  await job.save();
  res.json({ success: true, job });
});

export const deleteJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  await job.deleteOne();
  res.json({ success: true, message: "Job deleted" });
});
