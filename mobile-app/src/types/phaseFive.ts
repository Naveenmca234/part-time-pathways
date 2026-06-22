export type AiChatReply = {
  answer: string;
  quickReplies: string[];
};

export type OfflineEvent = {
  clientEventId: string;
  bookingId: string;
  type: "AGREE" | "CHECK_IN" | "ROUTE_POINT" | "PROOF_IMAGE" | "CHECK_OUT" | "SOS";
  capturedAt: string;
  payload: Record<string, any>;
};

export type FaceVerificationResult = {
  matchScore: number;
  livenessScore: number;
  verified: boolean;
  warning: string;
};

export type WorkerRank = {
  worker: { name: string; phone?: string; verified?: boolean };
  match: { score: number; level: string; reasons: string[] };
};
