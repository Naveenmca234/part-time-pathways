import { Request, Response } from "express";
import { UploadAsset } from "../models/UploadAsset";
import { User } from "../models/User";
import { Profile } from "../models/Profile";
import { Booking } from "../models/Booking";
import { env } from "../config/env";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { writeAuditLog } from "../utils/audit";

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const imagePurposes = ["PROFILE_PHOTO", "WORK_PROOF", "SELFIE", "COMPLAINT_PROOF", "DOCUMENT", "OTHER"];

export const storageConfig = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    provider: env.storageProvider,
    cloudinary: {
      enabled: Boolean(env.cloudinaryCloudName && env.cloudinaryUploadPreset),
      cloudName: env.cloudinaryCloudName,
      uploadPreset: env.cloudinaryUploadPreset
    },
    allowedTypes,
    maxSizeMb: 8,
    demoMode: env.storageProvider === "LOCAL_DEMO"
  });
});

export const registerUploadedAsset = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const purpose = String(req.body.purpose || "OTHER").toUpperCase();
  if (!imagePurposes.includes(purpose)) throw new AppError("Invalid upload purpose", 400);
  const fileType = String(req.body.fileType || "image/jpeg");
  if (!allowedTypes.includes(fileType)) throw new AppError("Unsupported file type", 400);
  const fileName = String(req.body.fileName || `ptp-${Date.now()}`);
  const url = String(req.body.url || req.body.localUri || `${env.appBaseUrl}/demo-uploads/${Date.now()}-${fileName}`);
  const asset: any = await UploadAsset.create({
    uploadedBy: req.user.id,
    purpose,
    provider: String(req.body.provider || env.storageProvider || "LOCAL_DEMO").toUpperCase(),
    url,
    publicId: String(req.body.publicId || ""),
    fileName,
    fileType,
    sizeBytes: Number(req.body.sizeBytes || 0),
    latitude: req.body.latitude ?? null,
    longitude: req.body.longitude ?? null,
    address: String(req.body.address || ""),
    capturedAt: req.body.capturedAt ? new Date(req.body.capturedAt) : null,
    geoTagText: String(req.body.geoTagText || "")
  } as any);

  if (purpose === "PROFILE_PHOTO") await User.findByIdAndUpdate(req.user.id, { profileImage: url });
  if (purpose === "DOCUMENT") {
    await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { documents: { name: fileName, url, status: "PENDING" } } },
      { upsert: true }
    );
  }

  await writeAuditLog(req, { module: "UPLOAD", action: "ASSET_REGISTERED", targetId: String(asset._id), targetType: "UploadAsset", metadata: { purpose } });
  res.status(201).json({ success: true, asset });
});

export const attachAssetToBooking = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) throw new AppError("Booking not found", 404);
  if (String(booking.workerId) !== req.user.id && String(booking.workGiverId) !== req.user.id && req.user.role !== "ADMIN") throw new AppError("Permission denied", 403);
  const type = String(req.body.type || "DURING").toUpperCase();
  const imageUrl = String(req.body.imageUrl || req.body.url || "");
  if (!imageUrl) throw new AppError("imageUrl required", 400);
  const proof = {
    imageUrl,
    type,
    note: String(req.body.note || ""),
    latitude: Number(req.body.latitude || 0),
    longitude: Number(req.body.longitude || 0),
    address: String(req.body.address || ""),
    capturedAt: req.body.capturedAt ? new Date(req.body.capturedAt) : new Date(),
    distanceFromJobMeters: Number(req.body.distanceFromJobMeters || 0),
    geoFenceStatus: String(req.body.geoFenceStatus || "UNKNOWN"),
    geoTagText: String(req.body.geoTagText || ""),
    watermarkText: String(req.body.watermarkText || "")
  };
  booking.proofImages.push(proof as any);
  booking.proofImage = imageUrl;
  await booking.save();
  await writeAuditLog(req, { module: "FIELD_PROOF", action: "PROOF_ATTACHED", targetId: String(booking._id), targetType: "Booking", metadata: { type } });
  res.json({ success: true, booking });
});

export const reviewAsset = asyncHandler(async (req: Request, res: Response) => {
  const asset = await UploadAsset.findByIdAndUpdate(
    req.params.assetId,
    { status: req.body.status || "APPROVED", adminNote: req.body.adminNote || "" },
    { new: true }
  );
  if (!asset) throw new AppError("Asset not found", 404);
  await writeAuditLog(req, { module: "UPLOAD", action: "ASSET_REVIEWED", targetId: String(asset._id), targetType: "UploadAsset", metadata: { status: asset.status } });
  res.json({ success: true, asset });
});
