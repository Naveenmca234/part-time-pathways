import { Request, Response, NextFunction } from "express";
import { Booking } from "../models/Booking";
import { Job } from "../models/Job";
import { SafetyAlert } from "../models/SafetyAlert";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { distanceInMeters, formatWorkDuration } from "../utils/geo";
import { buildWatermark, calculateRouteDistance } from "../utils/fieldIntelligence";

function extractGeo(payload: any) {
  const latitude = Number(payload?.latitude);
  const longitude = Number(payload?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude, address: payload.address || "", accuracy: payload.accuracy ?? null, capturedAt: payload.capturedAt ? new Date(payload.capturedAt) : new Date() };
}

function getDistance(job: any, geo: any, radius: number) {
  if (!Number.isFinite(job.latitude) || !Number.isFinite(job.longitude)) return { distance: null, inside: true };
  const distance = distanceInMeters(geo, { latitude: job.latitude, longitude: job.longitude });
  return { distance, inside: distance <= radius };
}

export const syncOfflineEvents = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError("Authentication required", 401));
  const events = Array.isArray(req.body.events) ? req.body.events : [];
  if (!events.length) throw new AppError("events array is required", 400);
  const results: any[] = [];

  for (const event of events) {
    try {
      const booking = await Booking.findById(event.bookingId) as any;
      if (!booking) throw new Error("Booking not found");
      if (String(booking.workerId) !== req.user.id && req.user.role !== "ADMIN") throw new Error("Permission denied");
      const duplicate = (booking.offlineSyncEvents || []).some((e: any) => e.clientEventId && e.clientEventId === event.clientEventId);
      if (duplicate) {
        results.push({ clientEventId: event.clientEventId, status: "DUPLICATE" });
        continue;
      }
      const job = await Job.findById(booking.jobId) as any;
      if (!job) throw new Error("Job not found");
      const payload = event.payload || {};
      const geo = extractGeo(payload);
      const radius = Number(booking.geoFenceRadiusMeters || job.allowedRadiusMeters || 500);
      const distance = geo ? getDistance(job, geo, radius) : { distance: null, inside: true };

      if (event.type === "AGREE") {
        booking.status = "AGREED";
        booking.digitalAgreement.agreedByWorker = true;
        booking.digitalAgreement.agreedAt = new Date(event.capturedAt || Date.now());
      }
      if (event.type === "CHECK_IN" && geo) {
        booking.status = "CHECKED_IN";
        booking.checkInTime = geo.capturedAt;
        booking.checkInLocation = { ...geo, distanceFromJobMeters: distance.distance, insideFence: distance.inside };
        booking.lastLocation = booking.checkInLocation;
        booking.locationVerified = Boolean(distance.inside);
        booking.routePoints.push({ ...booking.checkInLocation, event: "CHECK_IN" });
        booking.outsideFenceCount += distance.inside ? 0 : 1;
      }
      if (event.type === "ROUTE_POINT" && geo) {
        booking.lastLocation = { ...geo, distanceFromJobMeters: distance.distance, insideFence: distance.inside };
        booking.routePoints.push({ ...booking.lastLocation, event: "TRACK" });
        booking.outsideFenceCount += distance.inside ? 0 : 1;
      }
      if (event.type === "PROOF_IMAGE" && geo) {
        const proof = {
          imageUrl: payload.imageUrl || payload.localUri || "offline-proof.jpg",
          type: payload.type || "DURING",
          note: payload.note || "Offline proof synced later",
          ...geo,
          distanceFromJobMeters: distance.distance,
          geoFenceStatus: distance.inside ? "INSIDE" : "OUTSIDE",
          geoTagText: `${geo.latitude}, ${geo.longitude}`,
          watermarkText: buildWatermark({ jobTitle: job.title, proofType: payload.type || "DURING", latitude: geo.latitude, longitude: geo.longitude, address: geo.address, capturedAt: geo.capturedAt, distance: distance.distance })
        };
        booking.proofImages.push(proof as any);
        booking.proofImage = proof.imageUrl;
      }
      if (event.type === "CHECK_OUT" && geo) {
        booking.status = "CHECKED_OUT";
        booking.checkOutTime = geo.capturedAt;
        booking.checkOutLocation = { ...geo, distanceFromJobMeters: distance.distance, insideFence: distance.inside };
        booking.lastLocation = booking.checkOutLocation;
        booking.routePoints.push({ ...booking.checkOutLocation, event: "CHECK_OUT" });
        booking.outsideFenceCount += distance.inside ? 0 : 1;
        const mins = booking.checkInTime ? Math.max(0, Math.round((new Date(geo.capturedAt).getTime() - new Date(booking.checkInTime).getTime()) / 60000)) : 0;
        booking.totalWorkMinutes = mins;
        booking.totalWorkText = formatWorkDuration(mins);
      }
      if (event.type === "SOS" && geo) {
        await SafetyAlert.create({ bookingId: booking._id, workerId: req.user.id, workGiverId: booking.workGiverId || null, type: "SOS", message: payload.message || "Offline SOS alert synced", latitude: geo.latitude, longitude: geo.longitude, address: geo.address });
      }

      booking.distanceTravelledMeters = calculateRouteDistance(booking.routePoints as any);
      booking.offlineSyncEvents.push({ clientEventId: event.clientEventId || "", type: event.type, status: "SYNCED", capturedAt: event.capturedAt ? new Date(event.capturedAt) : null });
      booking.lastOfflineSyncAt = new Date();
      await booking.save();
      results.push({ clientEventId: event.clientEventId, type: event.type, status: "SYNCED", bookingStatus: booking.status });
    } catch (error: any) {
      results.push({ clientEventId: event.clientEventId, type: event.type, status: "FAILED", error: error.message });
    }
  }

  res.json({ success: true, synced: results.filter((r) => r.status === "SYNCED").length, failed: results.filter((r) => r.status === "FAILED").length, results });
});
