import crypto from "crypto";

function fingerprint(value: string) {
  return crypto.createHash("sha256").update(String(value || "")).digest("hex");
}

export function demoFaceMatch(input: { profileImageUrl?: string; selfieUrl: string; livenessToken?: string }) {
  const selfie = input.selfieUrl || "";
  const profile = input.profileImageUrl || "";
  const combined = fingerprint(`${profile}|${selfie}|${input.livenessToken || "ptp"}`);
  const bucket = parseInt(combined.slice(0, 6), 16) % 24;
  const hasSelfie = selfie.length > 5;
  const hasProfile = profile.length > 5;
  const matchScore = hasSelfie ? (hasProfile ? 76 + bucket : 72 + Math.floor(bucket / 2)) : 0;
  const livenessScore = hasSelfie ? 82 + (parseInt(combined.slice(6, 8), 16) % 16) : 0;
  const verified = matchScore >= 75 && livenessScore >= 80;
  return {
    matchScore: Math.min(99, matchScore),
    livenessScore: Math.min(99, livenessScore),
    verified,
    warning: verified ? "Selfie verification passed for demo attendance." : "Selfie verification needs manual admin review."
  };
}
