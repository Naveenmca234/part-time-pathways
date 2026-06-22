import { Booking } from "../models/Booking";

export type FraudResult = {
  score: number;
  level: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
};

export async function calculateBookingFraudRisk(booking: any): Promise<FraudResult> {
  const reasons: string[] = [];
  let score = 0;

  if (!booking.locationVerified) {
    score += 25;
    reasons.push("Check-in/checkout location is not fully verified.");
  }

  if (booking.locationWarning) {
    score += 20;
    reasons.push(booking.locationWarning);
  }

  if ((booking.outsideFenceCount || 0) > 0) {
    score += Math.min(booking.outsideFenceCount * 8, 30);
    reasons.push(`Worker moved outside geo-fence ${booking.outsideFenceCount} time(s).`);
  }

  if ((booking.totalWorkMinutes || 0) > 0 && booking.totalWorkMinutes < 15) {
    score += 20;
    reasons.push("Very short work duration compared to normal job flow.");
  }

  if (!booking.proofImages || booking.proofImages.length === 0) {
    score += 25;
    reasons.push("No geo-tagged work proof image uploaded.");
  }

  const outsideProofs = (booking.proofImages || []).filter((p: any) => p.geoFenceStatus === "OUTSIDE" || Number(p.distanceFromJobMeters || 0) > Number(booking.geoFenceRadiusMeters || 500));
  if (outsideProofs.length > 0) {
    score += Math.min(outsideProofs.length * 15, 30);
    reasons.push("One or more proof images were captured outside assigned job location.");
  }

  const imageUrls = (booking.proofImages || []).map((p: any) => p.imageUrl).filter(Boolean);
  const uniqueUrls = new Set(imageUrls);
  if (imageUrls.length > uniqueUrls.size) {
    score += 20;
    reasons.push("Same proof image appears more than once in this booking.");
  }

  if (booking.proofImages?.length) {
    const reusedProof = await Booking.findOne({
      _id: { $ne: booking._id },
      "proofImages.imageUrl": { $in: imageUrls }
    }).select("_id");
    if (reusedProof) {
      score += 25;
      reasons.push("Proof image was reused in another booking.");
    }
  }

  const finalScore = Math.min(100, Math.round(score));
  const level = finalScore >= 60 ? "HIGH" : finalScore >= 30 ? "MEDIUM" : "LOW";
  return { score: finalScore, level, reasons: reasons.length ? reasons : ["No major fraud signal detected."] };
}
