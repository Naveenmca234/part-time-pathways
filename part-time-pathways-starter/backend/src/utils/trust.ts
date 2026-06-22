import { Profile } from "../models/Profile";
import { Booking } from "../models/Booking";
import { Complaint } from "../models/Complaint";
import { User } from "../models/User";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export async function calculateTrustScore(userId: string) {
  const [profile, user, completed, cancelled, complaints, verifiedBookings] = await Promise.all([
    Profile.findOne({ userId }),
    User.findById(userId),
    Booking.countDocuments({ workerId: userId, status: { $in: ["COMPLETED", "PAID"] } }),
    Booking.countDocuments({ workerId: userId, status: "CANCELLED" }),
    Complaint.countDocuments({ $or: [{ raisedBy: userId }, { againstUserId: userId }] }),
    Booking.countDocuments({ workerId: userId, locationVerified: true })
  ]);

  const rating = Number((profile as any)?.rating || 0);
  const verificationScore = Number((profile as any)?.verificationScore || 0);
  const ratingScore = rating > 0 ? rating * 10 : 35;
  const completedScore = Math.min(completed * 2, 20);
  const verifiedScore = Math.min(verifiedBookings * 2, 15);
  const verificationBonus = Math.min(verificationScore / 5, 15);
  const userVerifiedBonus = user?.verified ? 10 : 0;
  const penalty = cancelled * 4 + complaints * 8;

  const trustScore = clamp(40 + ratingScore + completedScore + verifiedScore + verificationBonus + userVerifiedBonus - penalty);
  await Profile.findOneAndUpdate({ userId }, { trustScore, cancelledJobs: cancelled, complaintCount: complaints }, { upsert: true });

  return {
    trustScore,
    rating,
    completedJobs: completed,
    cancelledJobs: cancelled,
    complaints,
    verifiedBookings,
    verifiedProfile: Boolean(user?.verified)
  };
}
