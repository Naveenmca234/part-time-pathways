import { Request, Response, NextFunction } from "express";
import { SkillBadge } from "../models/SkillBadge";
import { Profile } from "../models/Profile";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const tests: Record<string, { question: string; answer: string }[]> = {
  Delivery: [
    { question: "What should you do before starting delivery?", answer: "verify address" },
    { question: "What is important for customer delivery?", answer: "on time" },
    { question: "What proof is needed after delivery?", answer: "photo" }
  ],
  Cleaning: [
    { question: "What proof should be uploaded before and after cleaning?", answer: "photo" },
    { question: "What should you check before leaving?", answer: "approval" },
    { question: "Which safety item is useful while cleaning?", answer: "gloves" }
  ],
  Construction: [
    { question: "What must be worn at construction site?", answer: "helmet" },
    { question: "Who should assign heavy work?", answer: "supervisor" },
    { question: "What should be reported immediately?", answer: "unsafe" }
  ],
  "Data Entry": [
    { question: "What is important in data entry?", answer: "accuracy" },
    { question: "Which file type is common for tabular data?", answer: "excel" },
    { question: "What should be protected?", answer: "data" }
  ]
};

export const listSkillTests = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    tests: Object.entries(tests).map(([skillName, questions]) => ({ skillName, totalQuestions: questions.length, questions: questions.map((q, index) => ({ id: index + 1, question: q.question })) }))
  });
});

export const submitSkillTest = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const skillName = String(req.body.skillName || "");
  const selected = tests[skillName];
  if (!selected) throw new AppError("Skill test not found", 404);
  const answers: string[] = Array.isArray(req.body.answers) ? req.body.answers : [];

  let correct = 0;
  selected.forEach((q, index) => {
    const answer = String(answers[index] || "").toLowerCase();
    if (answer.includes(q.answer.toLowerCase())) correct += 1;
  });

  const score = Math.round((correct / selected.length) * 100);
  const level = score >= 85 ? "EXPERT" : score >= 60 ? "INTERMEDIATE" : "BEGINNER";
  const badgeTitle = `${level.charAt(0)}${level.slice(1).toLowerCase()} ${skillName} Worker`;

  const badge = await SkillBadge.findOneAndUpdate(
    { userId: req.user.id, skillName },
    { userId: req.user.id, skillName, level, score, badgeTitle, status: "ACTIVE", issuedAt: new Date() },
    { upsert: true, new: true }
  );

  await Profile.findOneAndUpdate(
    { userId: req.user.id },
    { $addToSet: { skills: skillName }, $push: { badges: { skillName, level, issuedAt: new Date() } }, $inc: { verificationScore: 10 } },
    { upsert: true }
  );

  res.json({ success: true, badge, score, level });
});

export const myBadges = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const badges = await SkillBadge.find({ userId: req.user.id, status: "ACTIVE" }).sort({ issuedAt: -1 });
  res.json({ success: true, badges });
});
