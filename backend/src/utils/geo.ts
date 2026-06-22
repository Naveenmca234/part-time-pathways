export type GeoPoint = {
  latitude: number;
  longitude: number;
  address?: string;
};

export function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function distanceInMeters(from: GeoPoint, to: GeoPoint) {
  const earthRadius = 6371000;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadius * c);
}

export function formatWorkDuration(minutes: number) {
  const safeMinutes = Math.max(0, Math.round(minutes || 0));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (hours <= 0) return `${mins} min`;
  if (mins <= 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function parseGeo(body: any, prefix = "") {
  const latitude = Number(body[`${prefix}latitude`] ?? body.latitude);
  const longitude = Number(body[`${prefix}longitude`] ?? body.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return {
    latitude,
    longitude,
    address: body[`${prefix}address`] ?? body.address ?? ""
  };
}
