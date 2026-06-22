import bcrypt from "bcryptjs";
import { connectDB } from "../config/db";
import { User } from "../models/User";
import { Profile } from "../models/Profile";
import { Job } from "../models/Job";
import { Application } from "../models/Application";
import { Booking } from "../models/Booking";
import { Payment } from "../models/Payment";
import { Complaint } from "../models/Complaint";
import { Notification } from "../models/Notification";
import { Message } from "../models/Message";
import { Review } from "../models/Review";
import { SkillBadge } from "../models/SkillBadge";
import { SafetyAlert } from "../models/SafetyAlert";
import { SavedFilter } from "../models/SavedFilter";
import { WorkerShortlist } from "../models/WorkerShortlist";
import { AuditLog } from "../models/AuditLog";
import { UploadAsset } from "../models/UploadAsset";
import { OtpVerification } from "../models/OtpVerification";
import { ErrorLog } from "../models/ErrorLog";

const run = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Profile.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
    Complaint.deleteMany({}),
    Notification.deleteMany({}),
    Message.deleteMany({}),
    Review.deleteMany({}),
    SkillBadge.deleteMany({}),
    SafetyAlert.deleteMany({}),
    SavedFilter.deleteMany({}),
    WorkerShortlist.deleteMany({}),
    AuditLog.deleteMany({}),
    UploadAsset.deleteMany({}),
    OtpVerification.deleteMany({}),
    ErrorLog.deleteMany({})
  ]);

  const adminPass = await bcrypt.hash("Admin@123", 12);
  const workerPass = await bcrypt.hash("Worker@123", 12);
  const giverPass = await bcrypt.hash("Giver@123", 12);

  const admin = await User.create({ name: "Admin", email: "admin@ptp.com", phone: "9000000000", passwordHash: adminPass, role: "ADMIN", verified: true });
  const worker = await User.create({ name: "Naveen", email: "worker@ptp.com", phone: "9876543210", passwordHash: workerPass, role: "WORKER", verified: true, profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e" });
  const giver = await User.create({ name: "John Doe", email: "giver@ptp.com", phone: "9876543211", passwordHash: giverPass, role: "WORK_GIVER", verified: true, profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" });

  await Profile.create([
    { userId: admin._id, location: "Chennai", bio: "Platform administrator", trustScore: 100, verificationScore: 100 },
    { userId: worker._id, location: "Chennai", latitude: 13.0827, longitude: 80.2707, bio: "Hardworking part-time worker with delivery and helper experience.", skills: ["Construction", "Delivery", "Cleaning"], interests: ["Construction", "Delivery"], rating: 4.7, completedJobs: 12, trustScore: 94, verificationScore: 90, expectedDailyWage: 500, emergencyContact: { name: "Family", phone: "9999999999" } },
    { userId: giver._id, location: "Chennai", latitude: 13.083, longitude: 80.271, bio: "Hiring reliable workers for short-term jobs.", rating: 4.5, completedJobs: 8, trustScore: 91, verificationScore: 80 }
  ]);

  const jobs = await Job.create([
    { workGiverId: giver._id, title: "Construction Helper", description: "Need helpers for material movement and basic site support.", category: "Construction", location: "Chennai Central", latitude: 13.0827, longitude: 80.2707, allowedRadiusMeters: 500, date: "2026-06-25", startTime: "09:00", endTime: "17:00", amount: 500, requiredWorkers: 5, filledWorkers: 1, status: "OPEN" },
    { workGiverId: giver._id, title: "Delivery Person", description: "Deliver small packages around Anna Nagar.", category: "Delivery", location: "Anna Nagar East", latitude: 13.0844, longitude: 80.2182, allowedRadiusMeters: 400, date: "2026-06-26", startTime: "14:00", endTime: "20:00", amount: 300, requiredWorkers: 3, filledWorkers: 0, status: "OPEN" },
    { workGiverId: giver._id, title: "House Cleaner", description: "Cleaning support for house shifting.", category: "Cleaning", location: "T Nagar", latitude: 13.0418, longitude: 80.2341, allowedRadiusMeters: 300, date: "2026-06-27", startTime: "10:00", endTime: "15:00", amount: 250, requiredWorkers: 2, filledWorkers: 0, status: "OPEN" }
  ]);

  const application = await Application.create({ jobId: jobs[0]._id, workerId: worker._id, status: "ACCEPTED", message: "I can work full day and upload proof." });
  const checkIn = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const checkOut = new Date(Date.now() - 20 * 60 * 1000);
  const booking = await Booking.create({
    jobId: jobs[0]._id,
    workerId: worker._id,
    workGiverId: giver._id,
    status: "COMPLETION_VERIFIED",
    geoFenceRadiusMeters: 500,
    checkInTime: checkIn,
    checkOutTime: checkOut,
    checkInLocation: { latitude: 13.08272, longitude: 80.27075, address: "Chennai Central", capturedAt: checkIn, distanceFromJobMeters: 6, insideFence: true },
    checkOutLocation: { latitude: 13.08278, longitude: 80.2708, address: "Chennai Central", capturedAt: checkOut, distanceFromJobMeters: 12, insideFence: true },
    lastLocation: { latitude: 13.08278, longitude: 80.2708, address: "Chennai Central", capturedAt: checkOut, distanceFromJobMeters: 12, insideFence: true },
    routePoints: [
      { latitude: 13.08272, longitude: 80.27075, address: "Chennai Central", capturedAt: checkIn, distanceFromJobMeters: 6, insideFence: true, event: "CHECK_IN" },
      { latitude: 13.08282, longitude: 80.27082, address: "Chennai Central", capturedAt: new Date(Date.now() - 80 * 60 * 1000), distanceFromJobMeters: 19, insideFence: true, event: "TRACK" },
      { latitude: 13.08278, longitude: 80.2708, address: "Chennai Central", capturedAt: checkOut, distanceFromJobMeters: 12, insideFence: true, event: "CHECK_OUT" }
    ],
    distanceTravelledMeters: 30,
    outsideFenceCount: 0,
    locationVerified: true,
    totalWorkMinutes: 100,
    totalWorkText: "1 hr 40 min",
    proofImage: "https://images.unsplash.com/photo-1504307651254-35680f356dfd",
    proofImages: [{ imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd", type: "DURING", note: "Material arranged", latitude: 13.08275, longitude: 80.27078, address: "Chennai Central", capturedAt: new Date(Date.now() - 70 * 60 * 1000), distanceFromJobMeters: 9, geoFenceStatus: "INSIDE", geoTagText: "Construction Helper | Chennai Central | verified", watermarkText: "Part Time Pathways | DURING PROOF\nJob: Construction Helper\nWorker: Naveen\nLocation: 13.082750, 80.270780\nFence: 9m from assigned location" }],
    completionOtp: "123456",
    completionOtpExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    completionQrPayload: JSON.stringify({ type: "PTP_COMPLETION", otp: "123456" }),
    completionVerifiedAt: new Date(Date.now() - 15 * 60 * 1000),
    completionVerifiedBy: worker._id,
    completionVerificationMethod: "OTP",
    fraudRiskScore: 5,
    fraudRiskLevel: "LOW",
    fraudReasons: ["No major fraud signal detected."],
    trustSnapshot: { workerTrustScore: 94, workGiverTrustScore: 91, calculatedAt: new Date() }
  });

  await SkillBadge.create({ userId: worker._id, skillName: "Construction", level: "INTERMEDIATE", score: 78, badgeTitle: "Intermediate Construction Worker", status: "ACTIVE" });
  await SavedFilter.create({ userId: worker._id, name: "High Paying Delivery Near Me", category: "Delivery", location: "Chennai", minAmount: 300, maxDistanceKm: 10, shift: "EVENING", alertEnabled: true });
  await WorkerShortlist.create({ workGiverId: giver._id, workerId: worker._id, jobId: jobs[0]._id, note: "Reliable demo worker with geo verified attendance", tags: ["trusted", "construction"], priority: "FAVORITE" });
  await UploadAsset.create({ uploadedBy: worker._id, purpose: "WORK_PROOF", provider: "LOCAL_DEMO", url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd", fileName: "demo-proof.jpg", fileType: "image/jpeg", latitude: 13.08275, longitude: 80.27078, address: "Chennai Central", status: "PENDING", geoTagText: "Geo-tag proof ready for admin review" });
  await AuditLog.create({ actorId: admin._id, actorRole: "ADMIN", action: "SEED_DEMO_DATA", module: "DEMO", targetType: "Database", status: "INFO", metadata: { phase: 7 } });

  await Notification.create([{ userId: worker._id, title: "Demo Booking Ready", message: "Field verification booking is ready for demo.", type: "BOOKING" }, { userId: giver._id, title: "Worker Completion Verified", message: "Worker verified job completion using OTP.", type: "BOOKING" }]);

  console.log("Seed completed");
  console.log("Admin: admin@ptp.com / Admin@123");
  console.log("Worker: worker@ptp.com / Worker@123");
  console.log("Work Giver: giver@ptp.com / Giver@123");
  console.log("Demo completion OTP for first booking: 123456");
  process.exit(0);
};

run().catch((error) => { console.error(error); process.exit(1); });
