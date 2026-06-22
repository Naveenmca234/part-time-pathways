import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Profile } from "../models/Profile";
import { OtpVerification } from "../models/OtpVerification";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { loginSchema, registerSchema } from "../validators/authValidators";
import { createSixDigitOtp, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens";
import { writeAuditLog } from "../utils/audit";

const buildAuthResponse = async (user: any) => {
  const token = signAccessToken(String(user._id), user.role);
  const refreshToken = signRefreshToken(String(user._id), user.role);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  user.lastLoginAt = new Date();
  await user.save();
  return {
    token,
    accessToken: token,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      verified: user.verified,
      profileImage: user.profileImage
    }
  };
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const exists = await User.findOne({ email: data.email });
  if (exists) throw new AppError("Email already registered", 409);

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({
    name: data.name,
    email: data.email,
    phone: data.phone || "",
    passwordHash,
    role: data.role
  });

  await Profile.create({
    userId: user._id,
    skills: data.role === "WORKER" ? ["Construction", "Delivery"] : [],
    interests: data.role === "WORKER" ? ["Part Time Jobs"] : [],
    referralCode: `PTP${String(user._id).slice(-6).toUpperCase()}`
  });

  const auth = await buildAuthResponse(user);
  await writeAuditLog(req, { module: "AUTH", action: "REGISTER", targetId: String(user._id), targetType: "User" });
  res.status(201).json({ success: true, ...auth });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ email: data.email });
  if (!user) throw new AppError("Invalid email or password", 401);
  if (user.status === "BLOCKED") throw new AppError("Your account is blocked", 403);

  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) throw new AppError("Invalid email or password", 401);

  const auth = await buildAuthResponse(user);
  await writeAuditLog(req, { module: "AUTH", action: "LOGIN", targetId: String(user._id), targetType: "User" });
  res.json({ success: true, ...auth });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = String(req.body.refreshToken || "");
  if (!refreshToken) throw new AppError("Refresh token required", 400);
  const decoded = verifyRefreshToken(refreshToken);
  if (decoded.type !== "refresh") throw new AppError("Invalid refresh token", 401);
  const user = await User.findById(decoded.id);
  if (!user || !user.refreshTokenHash) throw new AppError("Refresh session not found", 401);
  const ok = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!ok) throw new AppError("Refresh token revoked", 401);
  if (user.status === "BLOCKED") throw new AppError("Your account is blocked", 403);
  const token = signAccessToken(String(user._id), user.role);
  res.json({ success: true, token, accessToken: token });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.id) await User.findByIdAndUpdate(req.user.id, { refreshTokenHash: "" });
  await writeAuditLog(req, { module: "AUTH", action: "LOGOUT", status: "INFO" });
  res.json({ success: true, message: "Logged out successfully" });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  if (!email) throw new AppError("Email required", 400);
  const user = await User.findOne({ email });
  // Always respond safely; demoOtp is included only to make college demo possible without email provider.
  const otp = createSixDigitOtp();
  if (user) {
    await OtpVerification.create({
      userId: user._id,
      email,
      purpose: "PASSWORD_RESET",
      otpHash: await bcrypt.hash(otp, 10),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });
    await writeAuditLog(req, { module: "AUTH", action: "PASSWORD_RESET_OTP_CREATED", targetId: String(user._id), targetType: "User" });
  }
  res.json({ success: true, message: "If the account exists, an OTP has been generated.", demoOtp: otp, expiresInMinutes: 10 });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const otp = String(req.body.otp || "");
  const newPassword = String(req.body.newPassword || "");
  if (!email || !otp || newPassword.length < 6) throw new AppError("Email, OTP and new password minimum 6 chars required", 400);
  const record = await OtpVerification.findOne({ email, purpose: "PASSWORD_RESET", usedAt: null }).sort({ createdAt: -1 });
  if (!record) throw new AppError("OTP not found or expired", 400);
  if (record.attempts >= record.maxAttempts) throw new AppError("Too many OTP attempts", 429);
  record.attempts += 1;
  await record.save();
  const ok = await bcrypt.compare(otp, record.otpHash);
  if (!ok) throw new AppError("Invalid OTP", 400);
  const user = await User.findOne({ email });
  if (!user) throw new AppError("User not found", 404);
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.refreshTokenHash = "";
  user.lastPasswordResetAt = new Date();
  await user.save();
  record.usedAt = new Date();
  await record.save();
  await writeAuditLog(req, { module: "AUTH", action: "PASSWORD_RESET_SUCCESS", targetId: String(user._id), targetType: "User" });
  res.json({ success: true, message: "Password reset successfully" });
});

export const me = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const user = await User.findById(req.user.id).select("-passwordHash -refreshTokenHash");
  const profile = await Profile.findOne({ userId: req.user.id });
  res.json({ success: true, user, profile });
});

export const demoLogin = asyncHandler(async (req: Request, res: Response) => {
  const role = String(req.params.role || req.body.role || "WORKER").toUpperCase();
  const emailMap: Record<string, string> = { WORKER: "worker@ptp.com", WORK_GIVER: "giver@ptp.com", ADMIN: "admin@ptp.com" };
  const email = emailMap[role] || emailMap.WORKER;
  const user = await User.findOne({ email });
  if (!user) throw new AppError("Demo account not seeded. Run npm run seed first.", 404);
  const auth = await buildAuthResponse(user);
  await writeAuditLog(req, { module: "AUTH", action: "DEMO_LOGIN", targetId: String(user._id), targetType: "User", metadata: { role } });
  res.json({ success: true, ...auth, demo: true });
});
