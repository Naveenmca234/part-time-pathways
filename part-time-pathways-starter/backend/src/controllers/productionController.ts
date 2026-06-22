import { Request, Response, NextFunction } from "express";
import { SavedFilter } from "../models/SavedFilter";
import { WorkerShortlist } from "../models/WorkerShortlist";
import { User } from "../models/User";
import { Profile } from "../models/Profile";
import { Job } from "../models/Job";
import { Booking } from "../models/Booking";
import { Payment } from "../models/Payment";
import { Complaint } from "../models/Complaint";
import { Notification } from "../models/Notification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { distanceInMeters } from "../utils/geo";

function userObjectId(id: string) {
  return id;
}

function shiftFromTime(startTime = "") {
  const hour = Number(String(startTime).split(":")[0] || 0);
  if (hour < 12) return "MORNING";
  if (hour < 17) return "AFTERNOON";
  if (hour < 21) return "EVENING";
  return "NIGHT";
}

function getReliabilityScore(profile: any, complaints: number, payments: number) {
  let score = 70;
  score += Math.min(15, (profile?.rating || 0) * 3);
  score += Math.min(10, profile?.completedJobs || 0);
  score += Math.min(5, payments);
  score -= Math.min(30, complaints * 8);
  score += profile?.userId?.verified ? 5 : 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export const listSavedFilters = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const filters = await SavedFilter.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, filters });
});

export const createSavedFilter = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  if (req.user.role !== "WORKER") throw new AppError("Saved job filters are for Workers", 403);
  const payload = {
    userId: req.user.id,
    name: req.body.name || "My Job Filter",
    query: req.body.query || "",
    category: req.body.category || "",
    location: req.body.location || "",
    minAmount: Number(req.body.minAmount || 0),
    maxDistanceKm: Number(req.body.maxDistanceKm || 0),
    date: req.body.date || "",
    shift: req.body.shift || "ANY",
    alertEnabled: req.body.alertEnabled !== false
  };
  const filter = await SavedFilter.findOneAndUpdate({ userId: req.user.id, name: payload.name }, payload, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(201).json({ success: true, filter });
});

export const deleteSavedFilter = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  await SavedFilter.deleteOne({ _id: req.params.id, userId: req.user.id });
  res.json({ success: true, message: "Saved filter removed" });
});

export const listShortlist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  if (req.user.role !== "WORK_GIVER") throw new AppError("Shortlist is for Work Givers", 403);
  const shortlist = await WorkerShortlist.find({ workGiverId: req.user.id })
    .populate("workerId", "name phone verified profileImage")
    .populate("jobId", "title location date")
    .sort({ updatedAt: -1 });
  res.json({ success: true, shortlist });
});

export const addToShortlist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  if (req.user.role !== "WORK_GIVER") throw new AppError("Shortlist is for Work Givers", 403);
  const worker = await User.findOne({ _id: req.body.workerId, role: "WORKER" });
  if (!worker) throw new AppError("Worker not found", 404);
  const item = await WorkerShortlist.findOneAndUpdate(
    { workGiverId: req.user.id, workerId: req.body.workerId, jobId: req.body.jobId || null },
    { note: req.body.note || "", tags: req.body.tags || [], priority: req.body.priority || "NORMAL" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Notification.create({ userId: worker._id, title: "You were shortlisted", message: "A Work Giver shortlisted your profile for future jobs.", type: "SHORTLIST" });
  res.status(201).json({ success: true, item });
});

export const removeFromShortlist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  await WorkerShortlist.deleteOne({ _id: req.params.id, workGiverId: req.user.id });
  res.json({ success: true, message: "Worker removed from shortlist" });
});

export const suggestReplacementWorkers = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const job = await Job.findById(req.params.jobId) as any;
  if (!job) throw new AppError("Job not found", 404);
  if (req.user.role !== "ADMIN" && String(job.workGiverId) !== req.user.id) throw new AppError("Permission denied", 403);
  const bookedWorkerIds = await Booking.find({ jobId: job._id, status: { $ne: "CANCELLED" } }).distinct("workerId");
  const workers = await User.find({ role: "WORKER", status: "ACTIVE", _id: { $nin: bookedWorkerIds } }).select("name phone verified profileImage").limit(100) as any[];
  const profiles = await Profile.find({ userId: { $in: workers.map(w => w._id) } }) as any[];
  const profileByUser = new Map(profiles.map(p => [String(p.userId), p]));
  const suggestions = workers.map((worker: any) => {
    const profile = profileByUser.get(String(worker._id));
    const skillMatch = profile?.skills?.includes(job.category) ? 30 : 10;
    const trust = Math.round((profile?.trustScore || 80) * 0.35);
    const rating = Math.round((profile?.rating || 0) * 5);
    const completed = Math.min(10, profile?.completedJobs || 0);
    let distanceScore = 10;
    let distanceMeters = null as number | null;
    if (profile?.latitude && profile?.longitude && job.latitude && job.longitude) {
      distanceMeters = Math.round(distanceInMeters({ latitude: profile.latitude, longitude: profile.longitude }, { latitude: job.latitude, longitude: job.longitude }));
      distanceScore = distanceMeters <= 3000 ? 15 : distanceMeters <= 10000 ? 8 : 3;
    }
    const score = Math.min(100, skillMatch + trust + rating + completed + distanceScore);
    return { worker, profile, score, distanceMeters, reason: [`${job.category} skill ${skillMatch >= 30 ? "matched" : "partially matched"}`, `Trust ${profile?.trustScore || 80}/100`, distanceMeters === null ? "Distance not available" : `${distanceMeters}m from job`] };
  }).sort((a, b) => b.score - a.score).slice(0, 10);
  res.json({ success: true, job, suggestions });
});

export const myCalendar = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const query = req.user.role === "WORKER" ? { workerId: userObjectId(req.user.id) } : req.user.role === "WORK_GIVER" ? { workGiverId: userObjectId(req.user.id) } : {};
  const bookings = await Booking.find(query).populate("jobId", "title category location date startTime endTime amount").sort({ createdAt: -1 }).limit(200) as any[];
  const events = bookings.map((booking: any) => ({
    bookingId: booking._id,
    status: booking.status,
    title: booking.jobId?.title || "Booking",
    category: booking.jobId?.category || "General",
    location: booking.jobId?.location || "",
    date: booking.jobId?.date || "",
    startTime: booking.jobId?.startTime || "",
    endTime: booking.jobId?.endTime || "",
    amount: booking.jobId?.amount || 0,
    shift: shiftFromTime(booking.jobId?.startTime || "")
  }));
  const grouped = events.reduce((acc: Record<string, any[]>, item) => {
    const key = item.date || "unscheduled";
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
  res.json({ success: true, events, grouped });
});

export const myPerformance = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const profile = await Profile.findOne({ userId: req.user.id });
  const [bookings, completed, paid, complaints] = await Promise.all([
    Booking.countDocuments({ $or: [{ workerId: req.user.id }, { workGiverId: req.user.id }] }),
    Booking.countDocuments({ $or: [{ workerId: req.user.id }, { workGiverId: req.user.id }], status: { $in: ["COMPLETED", "PAID"] } }),
    Payment.aggregate([{ $match: req.user.role === "WORKER" ? { workerId: (profile as any)?.userId } : { workGiverId: (profile as any)?.userId } }, { $group: { _id: null, total: { $sum: "$amount" }, commission: { $sum: "$commission" } } }]),
    Complaint.countDocuments({ $or: [{ raisedBy: req.user.id }, { againstUserId: req.user.id }] })
  ]);
  const punctuality = profile?.totalCheckIns ? Math.round(((profile?.onTimeCheckIns || 0) / profile.totalCheckIns) * 100) : 100;
  res.json({
    success: true,
    performance: {
      role: req.user.role,
      rating: profile?.rating || 0,
      trustScore: profile?.trustScore || 80,
      verificationScore: profile?.verificationScore || 40,
      completedJobs: completed || profile?.completedJobs || 0,
      totalBookings: bookings,
      cancelledJobs: profile?.cancelledJobs || 0,
      complaints,
      punctuality,
      earningsOrSpending: paid[0]?.total || 0,
      commission: paid[0]?.commission || 0,
      badges: profile?.badges || [],
      certificates: profile?.certificates || []
    }
  });
});

export const employerReliability = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne({ _id: req.params.id, role: "WORK_GIVER" }).select("name phone verified profileImage role") as any;
  if (!user) throw new AppError("Work Giver not found", 404);
  const profile = await Profile.findOne({ userId: user._id }).populate("userId", "verified") as any;
  const [complaints, completed, payments] = await Promise.all([
    Complaint.countDocuments({ againstUserId: user._id }),
    Booking.countDocuments({ workGiverId: user._id, status: { $in: ["COMPLETED", "PAID"] } }),
    Payment.countDocuments({ workGiverId: user._id, status: "PAID" })
  ]);
  const score = getReliabilityScore(profile, complaints, payments);
  res.json({ success: true, user, reliability: { score, complaints, completedJobs: completed, paidJobs: payments, rating: profile?.rating || 0, trustScore: profile?.trustScore || score, safeToApply: score >= 70 } });
});

export const demoPackage = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    demo: {
      accounts: [
        { role: "WORKER", email: "worker@ptp.com", password: "Worker@123", label: "Demo Worker" },
        { role: "WORK_GIVER", email: "giver@ptp.com", password: "Giver@123", label: "Demo Work Giver" },
        { role: "ADMIN", email: "admin@ptp.com", password: "Admin@123", label: "Demo Admin" }
      ],
      vivaFlow: ["Login as Worker", "Open Jobs", "Apply", "Open Proof tab", "Agree job", "Check-in inside geo-fence", "Upload geo-tag proof", "Verify OTP", "Show Admin dashboard", "Download PDF report"],
      highlights: ["AI match score", "Geo-fence attendance", "Face verification", "Offline sync", "Fraud detection", "Trust score", "PDF contracts", "Admin verification queue"]
    }
  });
});
