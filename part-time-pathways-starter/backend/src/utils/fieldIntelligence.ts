import crypto from "crypto";
import { distanceInMeters, formatWorkDuration } from "./geo";

export function generateOtp() {
  return String(crypto.randomInt(100000, 999999));
}

export function buildQrPayload(input: { bookingId: string; otp: string; expiresAt: Date }) {
  return JSON.stringify({ type: "PTP_COMPLETION", bookingId: input.bookingId, otp: input.otp, expiresAt: input.expiresAt.toISOString() });
}

export function buildWatermark(input: {
  jobTitle: string;
  workerName?: string;
  proofType: string;
  latitude: number;
  longitude: number;
  address?: string;
  capturedAt: Date;
  distance?: number | null;
}) {
  const time = input.capturedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const distanceText = typeof input.distance === "number" ? `${input.distance}m from assigned location` : "distance unavailable";
  return [
    `Part Time Pathways | ${input.proofType} PROOF`,
    `Job: ${input.jobTitle}`,
    input.workerName ? `Worker: ${input.workerName}` : "Worker: Verified account",
    `Location: ${input.latitude.toFixed(6)}, ${input.longitude.toFixed(6)}`,
    `Time: ${time}`,
    `Fence: ${distanceText}`,
    input.address ? `Address: ${input.address}` : ""
  ].filter(Boolean).join("\n");
}

export function calculateRouteDistance(points: Array<{ latitude: number; longitude: number }>) {
  if (!points || points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += distanceInMeters(points[i - 1], points[i]);
  }
  return Math.round(total);
}

export function computeLiveWorkText(checkInTime?: Date | string | null) {
  if (!checkInTime) return "0 min";
  const mins = Math.max(0, Math.round((Date.now() - new Date(checkInTime).getTime()) / 60000));
  return formatWorkDuration(mins);
}
