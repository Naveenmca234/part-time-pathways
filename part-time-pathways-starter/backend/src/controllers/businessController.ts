import { Request, Response, NextFunction } from "express";
import { Profile } from "../models/Profile";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const plans = [
  { id: "FREE", name: "Free", price: 0, jobsPerMonth: 3, features: ["Basic job posting", "Manual worker selection", "Standard support"] },
  { id: "PRO", name: "Pro", price: 499, jobsPerMonth: 50, features: ["AI worker ranking", "Priority job listing", "PDF contracts", "CSV reports"] },
  { id: "BUSINESS", name: "Business", price: 1499, jobsPerMonth: 9999, features: ["Unlimited jobs", "Live map monitoring", "Fraud dashboard", "Dedicated admin reports"] }
];

const trainingModules = [
  { id: "delivery-safety", title: "Delivery Safety Basics", skill: "Delivery", minutes: 8 },
  { id: "cleaning-proof", title: "Cleaning Before/After Proof", skill: "Cleaning", minutes: 6 },
  { id: "construction-safety", title: "Construction Helper Safety", skill: "Construction", minutes: 10 },
  { id: "event-staff", title: "Event Staff Behaviour", skill: "Event Staff", minutes: 7 }
];

function codeFromUser(userId: string) {
  return `PTP${String(userId).slice(-6).toUpperCase()}`;
}

export const getSubscriptionPlans = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, plans });
});

export const chooseSubscriptionPlan = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const plan = String(req.body.plan || "FREE").toUpperCase();
  if (!plans.some((p) => p.id === plan)) throw new AppError("Invalid plan", 400);
  const profile = await Profile.findOneAndUpdate({ userId: req.user.id }, { subscriptionPlan: plan }, { upsert: true, new: true });
  res.json({ success: true, profile, selectedPlan: plans.find((p) => p.id === plan) });
});

export const myReferral = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const code = codeFromUser(req.user.id);
  const profile = await Profile.findOneAndUpdate({ userId: req.user.id }, { $setOnInsert: { referralCode: code }, $set: { referralCode: code } }, { upsert: true, new: true });
  res.json({ success: true, referralCode: code, referralPoints: profile.referralPoints || 0, referredBy: profile.referredBy || "" });
});

export const applyReferral = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const referralCode = String(req.body.referralCode || "").toUpperCase().trim();
  if (!referralCode) throw new AppError("referralCode is required", 400);
  const profile = await Profile.findOneAndUpdate({ userId: req.user.id }, { referredBy: referralCode, $inc: { referralPoints: 25 } }, { upsert: true, new: true });
  await Profile.updateOne({ referralCode }, { $inc: { referralPoints: 50 } });
  res.json({ success: true, message: "Referral applied. Bonus points added for demo business model.", profile });
});

export const trainingList = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, modules: trainingModules });
});

export const completeTraining = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const moduleId = String(req.params.moduleId);
  const module = trainingModules.find((m) => m.id === moduleId);
  if (!module) throw new AppError("Training module not found", 404);
  const profile = await Profile.findOneAndUpdate(
    { userId: req.user.id },
    {
      $push: {
        trainingProgress: { moduleId, title: module.title, status: "COMPLETED", completedAt: new Date() },
        badges: { skillName: module.skill, level: "TRAINED", issuedAt: new Date() }
      },
      $inc: { verificationScore: 5 }
    },
    { upsert: true, new: true }
  );
  res.json({ success: true, badge: { skillName: module.skill, title: `${module.skill} Trained Worker`, module: module.title }, profile });
});
