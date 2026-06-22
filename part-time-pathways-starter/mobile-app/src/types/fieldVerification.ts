export type GeoLocationPayload = {
  latitude: number;
  longitude: number;
  address?: string;
  accuracy?: number | null;
};

export type ProofImagePayload = GeoLocationPayload & {
  imageUrl: string;
  type: "BEFORE" | "DURING" | "AFTER" | "OTHER";
  note?: string;
  capturedAt: string;
  distanceFromJobMeters?: number | null;
  geoFenceStatus?: "INSIDE" | "OUTSIDE" | "UNKNOWN";
  watermarkText?: string;
  geoTagText?: string;
};

export type FieldBooking = {
  id: string;
  title: string;
  employer: string;
  location: string;
  latitude: number;
  longitude: number;
  radiusMeters?: number;
  status: "ACCEPTED" | "AGREED" | "CHECKED_IN" | "CHECKED_OUT" | "COMPLETION_VERIFIED" | "COMPLETED" | "PAID" | "CANCELLED";
  checkInTime?: string | null;
  checkOutTime?: string | null;
  totalWorkText?: string;
  outsideFenceCount?: number;
  distanceTravelledMeters?: number;
  fraudRiskScore?: number;
  fraudRiskLevel?: "LOW" | "MEDIUM" | "HIGH";
  trustScore?: number;
  invoiceId?: string;
};

export type BookingIntelligence = {
  liveWorkText: string;
  geoFence: {
    radiusMeters: number;
    outsideFenceCount: number;
    distanceTravelledMeters: number;
    lastLocation?: GeoLocationPayload | null;
  };
  intelligence: {
    fraud: { score: number; level: "LOW" | "MEDIUM" | "HIGH"; reasons: string[] };
    workerTrust: { trustScore: number; completedJobs: number; complaints: number; verifiedBookings: number };
    giverTrust: { trustScore: number };
  };
};

export type SkillBadge = {
  skillName: string;
  level: "BEGINNER" | "INTERMEDIATE" | "EXPERT";
  score: number;
  badgeTitle: string;
};
