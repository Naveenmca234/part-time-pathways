import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { api } from "./api";
import { BookingIntelligence, GeoLocationPayload, ProofImagePayload } from "../types/fieldVerification";

export async function getCurrentGeoLocation(): Promise<GeoLocationPayload> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error("Location permission is required for job check-in, checkout, route tracking and geo-tagged proof.");
  }

  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
  let address = "";

  try {
    const places = await Location.reverseGeocodeAsync({ latitude: position.coords.latitude, longitude: position.coords.longitude });
    const first = places[0];
    if (first) address = [first.name, first.street, first.city, first.region, first.postalCode].filter(Boolean).join(", ");
  } catch {
    address = "Address not available";
  }

  return { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy ?? null, address };
}

export function buildLocalWatermark(proof: ProofImagePayload, title = "Part Time Pathways") {
  const time = new Date(proof.capturedAt).toLocaleString();
  return `${title}\n${proof.type} PROOF | ${time}\n${proof.latitude.toFixed(6)}, ${proof.longitude.toFixed(6)}\n${proof.address || "Address attached"}`;
}

export async function captureWorkProofPhoto(type: ProofImagePayload["type"] = "DURING", note = "") {
  const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
  if (cameraPermission.status !== "granted") throw new Error("Camera permission is required to capture work proof.");

  const geo = await getCurrentGeoLocation();
  const photo = await ImagePicker.launchCameraAsync({ allowsEditing: false, quality: 0.75, exif: true });
  if (photo.canceled || !photo.assets?.[0]) return null;

  const asset = photo.assets[0];
  const proof: ProofImagePayload = { imageUrl: asset.uri, type, note, capturedAt: new Date().toISOString(), ...geo, geoFenceStatus: "UNKNOWN" };
  proof.watermarkText = buildLocalWatermark(proof, note || "Part Time Pathways Field Proof");
  return proof;
}

export async function agreeToJob(bookingId: string) {
  const { data } = await api.patch(`/bookings/${bookingId}/agree`);
  return data;
}

export async function checkInBooking(bookingId: string) {
  const geo = await getCurrentGeoLocation();
  const { data } = await api.patch(`/bookings/${bookingId}/check-in`, geo);
  return data;
}

export async function sendRoutePoint(bookingId: string, event: "TRACK" | "SOS" = "TRACK") {
  const geo = await getCurrentGeoLocation();
  const { data } = await api.post(`/bookings/${bookingId}/route-points`, { ...geo, event });
  return data;
}

export async function uploadProofImage(bookingId: string, payload: ProofImagePayload) {
  const { data } = await api.post(`/bookings/${bookingId}/proof-images`, payload);
  return data;
}

export async function checkOutBooking(bookingId: string) {
  const geo = await getCurrentGeoLocation();
  const { data } = await api.patch(`/bookings/${bookingId}/check-out`, geo);
  return data;
}

export async function verifyCompletionOtp(bookingId: string, otp: string) {
  const { data } = await api.patch(`/bookings/${bookingId}/verify-completion`, { otp });
  return data;
}

export async function getBookingIntelligence(bookingId: string): Promise<BookingIntelligence> {
  const { data } = await api.get(`/bookings/${bookingId}/intelligence`);
  return data;
}

export async function raiseSosAlert(bookingId: string, message = "Emergency support needed from field location") {
  const geo = await getCurrentGeoLocation();
  const { data } = await api.post(`/safety/alerts`, { bookingId, type: "SOS", message, ...geo });
  return data;
}

export function startRouteTracking(bookingId: string, onPoint: (data: any) => void, onError?: (message: string) => void) {
  let subscription: Location.LocationSubscription | null = null;
  let stopped = false;

  async function start() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") throw new Error("Location permission is required for live route tracking.");
    subscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 60000, distanceInterval: 25 },
      async () => {
        if (stopped) return;
        try {
          const data = await sendRoutePoint(bookingId, "TRACK");
          onPoint(data);
        } catch (error: any) {
          onError?.(error?.message || "Route tracking failed");
        }
      }
    );
  }

  start().catch((error) => onError?.(error.message));
  return () => {
    stopped = true;
    if (subscription) subscription.remove();
  };
}
