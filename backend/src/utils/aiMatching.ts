import { distanceInMeters } from "./geo";

export type MatchInput = {
  workerProfile?: any;
  worker?: any;
  job: any;
  trustScore?: number;
  fraudRiskScore?: number;
};

function normalize(value: string) {
  return String(value || "").toLowerCase().trim();
}

export function calculateJobMatchScore(input: MatchInput) {
  const profile = input.workerProfile || {};
  const job = input.job || {};
  const skills = (profile.skills || []).map(normalize);
  const interests = (profile.interests || []).map(normalize);
  const category = normalize(job.category);
  const reasons: string[] = [];
  let score = 35;

  if (skills.includes(category)) {
    score += 25;
    reasons.push(`Skill matched with ${job.category}.`);
  } else if (interests.includes(category)) {
    score += 15;
    reasons.push(`Interest matched with ${job.category}.`);
  } else {
    reasons.push("Category is not directly in worker skills, but still available.");
  }

  if (Number.isFinite(profile.latitude) && Number.isFinite(profile.longitude) && Number.isFinite(job.latitude) && Number.isFinite(job.longitude)) {
    const distance = distanceInMeters({ latitude: profile.latitude, longitude: profile.longitude }, { latitude: job.latitude, longitude: job.longitude });
    if (distance <= 3000) {
      score += 20;
      reasons.push(`Worker is nearby (${distance}m from job location).`);
    } else if (distance <= 10000) {
      score += 10;
      reasons.push(`Worker is within reachable distance (${Math.round(distance / 1000)}km).`);
    } else {
      score -= 8;
      reasons.push(`Worker is far from job (${Math.round(distance / 1000)}km).`);
    }
  } else {
    score += 5;
    reasons.push("Location-ready profile; exact distance can be calculated when GPS is enabled.");
  }

  const trust = Number(input.trustScore ?? profile.trustScore ?? 80);
  if (trust >= 90) {
    score += 15;
    reasons.push("High trust score.");
  } else if (trust >= 75) {
    score += 8;
    reasons.push("Good trust score.");
  } else {
    score -= 10;
    reasons.push("Trust score needs improvement.");
  }

  const rating = Number(profile.rating || 0);
  if (rating >= 4.5) {
    score += 10;
    reasons.push("Excellent user rating.");
  } else if (rating >= 3.5) {
    score += 5;
    reasons.push("Good user rating.");
  }

  const completed = Number(profile.completedJobs || 0);
  if (completed >= 20) {
    score += 8;
    reasons.push("Experienced worker with many completed jobs.");
  } else if (completed >= 5) {
    score += 5;
    reasons.push("Worker has previous completed job experience.");
  }

  const fraud = Number(input.fraudRiskScore || 0);
  if (fraud >= 60) {
    score -= 25;
    reasons.push("High fraud risk history should be reviewed.");
  } else if (fraud >= 30) {
    score -= 10;
    reasons.push("Medium fraud risk history.");
  } else {
    score += 5;
    reasons.push("Low fraud risk profile.");
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  return {
    score: finalScore,
    level: finalScore >= 85 ? "EXCELLENT" : finalScore >= 70 ? "GOOD" : finalScore >= 50 ? "AVERAGE" : "LOW",
    reasons
  };
}

export function answerAssistant(message: string, role: string, context: any = {}) {
  const q = normalize(message);
  if (!q) {
    return {
      answer: "Ask me to find jobs, explain earnings, rank workers, check field proof, or summarize bookings.",
      quickReplies: ["Find jobs near me", "Show my earnings", "Explain fraud risk", "Rank best workers"]
    };
  }

  if (q.includes("earn") || q.includes("wallet") || q.includes("payment")) {
    return {
      answer: `Your wallet view should focus on completed bookings, paid invoices, and platform commission. Current demo total shown by backend: ₹${context.totalEarnings || 0}.`,
      quickReplies: ["Download invoice", "Show paid jobs", "This month earnings"]
    };
  }

  if (q.includes("fraud") || q.includes("risk") || q.includes("fake")) {
    return {
      answer: "Fraud score checks geo-fence mismatch, short work time, reused proof image, missing proof, repeated outside-fence movement, and unresolved complaints.",
      quickReplies: ["Open fraud dashboard", "Show location warnings", "Explain trust score"]
    };
  }

  if (q.includes("worker") && (q.includes("best") || q.includes("rank") || q.includes("recommend"))) {
    return {
      answer: "Best workers are ranked by skill match, distance, trust score, rating, completed jobs, availability, cancellation history, and fraud risk.",
      quickReplies: ["Rank applications", "Show verified workers", "Filter high trust"]
    };
  }

  if (q.includes("job") || q.includes("near") || q.includes("work")) {
    return {
      answer: role === "WORK_GIVER"
        ? "Post a job with exact location, time, wage, required workers and category. The system will recommend the best workers automatically."
        : "I can recommend jobs using your skills, distance, time availability, trust score and expected wage.",
      quickReplies: ["High paying jobs", "Nearby jobs", "Evening jobs", "Jobs matching my skills"]
    };
  }

  if (q.includes("contract") || q.includes("certificate") || q.includes("pdf")) {
    return {
      answer: "You can generate job contract PDFs after booking acceptance and worker experience certificates after completed jobs.",
      quickReplies: ["Generate contract", "Download certificate", "Show invoice"]
    };
  }

  return {
    answer: "Part Time Pathways AI can help with job search, worker ranking, field verification, trust score, fraud risk, invoices and certificates.",
    quickReplies: ["Find jobs", "Rank workers", "Explain trust", "Offline sync help"]
  };
}
