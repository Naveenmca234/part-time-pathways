import mongoose, { Schema } from "mongoose";

const geoPointSchema = new Schema(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, default: "" },
    accuracy: { type: Number, default: null },
    capturedAt: { type: Date, default: Date.now },
    distanceFromJobMeters: { type: Number, default: null },
    insideFence: { type: Boolean, default: true },
    speedKmph: { type: Number, default: null }
  },
  { _id: false }
);

const routePointSchema = new Schema(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, default: "" },
    accuracy: { type: Number, default: null },
    capturedAt: { type: Date, default: Date.now },
    distanceFromJobMeters: { type: Number, default: null },
    insideFence: { type: Boolean, default: true },
    speedKmph: { type: Number, default: null },
    event: { type: String, enum: ["TRACK", "CHECK_IN", "CHECK_OUT", "SOS"], default: "TRACK" }
  },
  { _id: true }
);

const proofImageSchema = new Schema(
  {
    imageUrl: { type: String, required: true },
    type: { type: String, enum: ["BEFORE", "DURING", "AFTER", "OTHER"], default: "DURING" },
    note: { type: String, default: "" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, default: "" },
    accuracy: { type: Number, default: null },
    capturedAt: { type: Date, default: Date.now },
    distanceFromJobMeters: { type: Number, default: null },
    geoTagText: { type: String, default: "" },
    watermarkText: { type: String, default: "" },
    geoFenceStatus: { type: String, enum: ["INSIDE", "OUTSIDE", "UNKNOWN"], default: "UNKNOWN" },
    employerVerified: { type: Boolean, default: false },
    employerNote: { type: String, default: "" },
    imageHash: { type: String, default: "" }
  },
  { _id: true }
);


const faceVerificationSchema = new Schema(
  {
    selfieUrl: { type: String, default: "" },
    profileImageUrl: { type: String, default: "" },
    matchScore: { type: Number, default: 0 },
    livenessScore: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date, default: null },
    method: { type: String, enum: ["SELFIE_DEMO", "ML_READY", "MANUAL_ADMIN"], default: "SELFIE_DEMO" },
    warning: { type: String, default: "" }
  },
  { _id: false }
);

const offlineSyncEventSchema = new Schema(
  {
    clientEventId: { type: String, default: "" },
    type: { type: String, default: "" },
    status: { type: String, enum: ["SYNCED", "DUPLICATE", "FAILED"], default: "SYNCED" },
    receivedAt: { type: Date, default: Date.now },
    capturedAt: { type: Date, default: null },
    note: { type: String, default: "" }
  },
  { _id: true }
);

const contractSchema = new Schema(
  {
    contractNumber: { type: String, default: "" },
    status: { type: String, enum: ["DRAFT", "ISSUED", "SIGNED", "COMPLETED"], default: "DRAFT" },
    workerSignedAt: { type: Date, default: null },
    workGiverSignedAt: { type: Date, default: null },
    pdfGeneratedAt: { type: Date, default: null },
    terms: { type: [String], default: [] }
  },
  { _id: false }
);

const digitalAgreementSchema = new Schema(
  {
    agreedByWorker: { type: Boolean, default: false },
    agreedAt: { type: Date, default: null },
    termsVersion: { type: String, default: "PTP-FIELD-V1" },
    termsText: {
      type: String,
      default: "Worker agrees to reach the assigned location, check in only from the job geo-fence, submit geo-tagged proof, complete assigned work safely, and verify completion using Work Giver OTP/QR."
    }
  },
  { _id: false }
);

const bookingSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    workGiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["ACCEPTED", "AGREED", "CHECKED_IN", "CHECKED_OUT", "COMPLETION_VERIFIED", "COMPLETED", "PAID", "CANCELLED"],
      default: "ACCEPTED"
    },
    geoFenceRadiusMeters: { type: Number, default: 500 },
    checkInTime: { type: Date, default: null },
    checkOutTime: { type: Date, default: null },
    checkInLocation: { type: geoPointSchema, default: null },
    checkOutLocation: { type: geoPointSchema, default: null },
    lastLocation: { type: geoPointSchema, default: null },
    routePoints: { type: [routePointSchema], default: [] },
    outsideFenceCount: { type: Number, default: 0 },
    distanceTravelledMeters: { type: Number, default: 0 },
    locationVerified: { type: Boolean, default: false },
    locationWarning: { type: String, default: "" },
    totalWorkMinutes: { type: Number, default: 0 },
    totalWorkText: { type: String, default: "0 min" },
    proofImage: { type: String, default: "" },
    proofImages: { type: [proofImageSchema], default: [] },
    completionOtp: { type: String, default: "" },
    completionOtpExpiresAt: { type: Date, default: null },
    completionQrPayload: { type: String, default: "" },
    completionVerifiedAt: { type: Date, default: null },
    completionVerifiedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    completionVerificationMethod: { type: String, enum: ["OTP", "QR", "ADMIN_OVERRIDE", "NONE"], default: "NONE" },
    employerCompletionNote: { type: String, default: "" },
    completedAt: { type: Date, default: null },
    digitalAgreement: { type: digitalAgreementSchema, default: () => ({}) },
    fraudRiskScore: { type: Number, default: 0 },
    fraudRiskLevel: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },
    fraudReasons: { type: [String], default: [] },
    trustSnapshot: {
      workerTrustScore: { type: Number, default: 80 },
      workGiverTrustScore: { type: Number, default: 80 },
      calculatedAt: { type: Date, default: null }
    },
    faceVerification: { type: faceVerificationSchema, default: () => ({}) },
    offlineSyncEvents: { type: [offlineSyncEventSchema], default: [] },
    lastOfflineSyncAt: { type: Date, default: null },
    contract: { type: contractSchema, default: () => ({}) },
    invoiceId: { type: String, default: "" }
  },
  { timestamps: true }
);

bookingSchema.index({ jobId: 1, workerId: 1 }, { unique: true });
bookingSchema.index({ workerId: 1, status: 1 });
bookingSchema.index({ workGiverId: 1, status: 1 });
bookingSchema.index({ status: 1, fraudRiskLevel: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);
