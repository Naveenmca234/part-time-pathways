import * as ImagePicker from "expo-image-picker";
import { api } from "./api";
import { getCurrentGeoLocation } from "./fieldVerification";
import { AiChatReply, FaceVerificationResult, OfflineEvent } from "../types/phaseFive";

const offlineQueue: OfflineEvent[] = [];

function makeEventId() {
  return `ptp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function askAiAssistant(message: string): Promise<AiChatReply> {
  const { data } = await api.post("/ai/chat", { message });
  return { answer: data.answer, quickReplies: data.quickReplies || [] };
}

export async function getSmartJobRecommendations() {
  const { data } = await api.get("/ai/recommendations/jobs");
  return data.recommendations || [];
}

export async function getDemandForecast() {
  const { data } = await api.get("/ai/demand-forecast");
  return data.forecast || [];
}

export async function queueOfflineFieldEvent(bookingId: string, type: OfflineEvent["type"], payload: Record<string, any> = {}) {
  const event: OfflineEvent = { clientEventId: makeEventId(), bookingId, type, capturedAt: new Date().toISOString(), payload };
  offlineQueue.push(event);
  return event;
}

export function getOfflineQueueCount() {
  return offlineQueue.length;
}

export async function queueCurrentLocationEvent(bookingId: string, type: OfflineEvent["type"]) {
  const geo = await getCurrentGeoLocation();
  return queueOfflineFieldEvent(bookingId, type, geo);
}

export async function flushOfflineQueue() {
  if (!offlineQueue.length) return { synced: 0, failed: 0, results: [] };
  const events = [...offlineQueue];
  const { data } = await api.post("/offline/sync", { events });
  if (data?.success) offlineQueue.splice(0, events.length);
  return data;
}

export async function captureFaceSelfieForBooking(bookingId: string): Promise<FaceVerificationResult> {
  const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
  if (cameraPermission.status !== "granted") throw new Error("Camera permission is required for selfie attendance verification.");
  const photo = await ImagePicker.launchCameraAsync({ allowsEditing: false, quality: 0.7 });
  if (photo.canceled || !photo.assets?.[0]) throw new Error("Selfie capture cancelled.");
  const { data } = await api.post(`/verification/bookings/${bookingId}/face`, { selfieUrl: photo.assets[0].uri, livenessToken: new Date().toISOString() });
  return data.faceVerification;
}

export function getContractPdfUrl(bookingId: string) {
  return `/documents/contracts/${bookingId}.pdf`;
}

export function getMyCertificatePdfUrl() {
  return "/documents/certificates/me.pdf";
}

export async function getSubscriptionPlans() {
  const { data } = await api.get("/business/plans");
  return data.plans || [];
}

export async function getMyReferral() {
  const { data } = await api.get("/business/referral/my");
  return data;
}

export async function completeTraining(moduleId: string) {
  const { data } = await api.post(`/business/training/${moduleId}/complete`);
  return data;
}
