import { Request, Response, NextFunction } from "express";
import { Application } from "../models/Application";
import { Booking } from "../models/Booking";
import { Job } from "../models/Job";
import { Notification } from "../models/Notification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

export const applyJob = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (job.status !== "OPEN") throw new AppError("Job is not open", 400);
  if (job.filledWorkers >= job.requiredWorkers) throw new AppError("Job positions already filled", 400);

  const application = await Application.create({
    jobId: job._id,
    workerId: req.user.id,
    message: req.body.message || "I am interested in this job."
  });

  await Notification.create({
    userId: job.workGiverId,
    title: "New Application",
    message: "A worker applied for your job.",
    type: "APPLICATION"
  });

  res.status(201).json({ success: true, application });
});

export const myApplications = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const applications = await Application.find({ workerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate("jobId");
  res.json({ success: true, applications });
});

export const jobApplications = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  const applications = await Application.find({ jobId: job._id })
    .sort({ createdAt: -1 })
    .populate("workerId", "name email phone verified profileImage");
  res.json({ success: true, applications });
});

export const updateApplicationStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const { status } = req.body;
  if (!["ACCEPTED", "REJECTED"].includes(status)) throw new AppError("Invalid status", 400);

  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError("Application not found", 404);

  const job = await Job.findById(application.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);

  application.status = status;
  await application.save();

  let booking = null;
  if (status === "ACCEPTED") {
    if (job.filledWorkers >= job.requiredWorkers) throw new AppError("Job positions already filled", 400);
    booking = await Booking.create({
      jobId: job._id,
      workerId: application.workerId,
      workGiverId: job.workGiverId,
      status: "ACCEPTED",
      geoFenceRadiusMeters: job.allowedRadiusMeters || 500
    });
    job.filledWorkers += 1;
    if (job.filledWorkers >= job.requiredWorkers) job.status = "CLOSED";
    await job.save();
  }

  await Notification.create({
    userId: application.workerId,
    title: status === "ACCEPTED" ? "Application Accepted" : "Application Rejected",
    message: status === "ACCEPTED" ? "Your booking has been created." : "Your application was rejected.",
    type: "APPLICATION_STATUS"
  });

  res.json({ success: true, application, booking });
});
