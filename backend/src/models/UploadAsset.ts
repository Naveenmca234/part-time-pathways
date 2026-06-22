import mongoose, { Schema } from "mongoose";

const uploadAssetSchema = new Schema(
  {
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    purpose: {
      type: String,
      enum: ["PROFILE_PHOTO", "DOCUMENT", "WORK_PROOF", "SELFIE", "COMPLAINT_PROOF", "TRAINING", "OTHER"],
      default: "OTHER"
    },
    provider: { type: String, enum: ["CLOUDINARY", "SUPABASE", "LOCAL_DEMO"], default: "LOCAL_DEMO" },
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileType: { type: String, default: "" },
    sizeBytes: { type: Number, default: 0 },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    address: { type: String, default: "" },
    capturedAt: { type: Date, default: null },
    geoTagText: { type: String, default: "" },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    adminNote: { type: String, default: "" }
  },
  { timestamps: true }
);

uploadAssetSchema.index({ uploadedBy: 1, purpose: 1, createdAt: -1 });
uploadAssetSchema.index({ status: 1, purpose: 1 });

export const UploadAsset = mongoose.model("UploadAsset", uploadAssetSchema);
