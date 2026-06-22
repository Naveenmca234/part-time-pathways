import { Router } from "express";
import authRoutes from "./authRoutes";
import jobRoutes from "./jobRoutes";
import applicationRoutes from "./applicationRoutes";
import bookingRoutes from "./bookingRoutes";
import complaintRoutes from "./complaintRoutes";
import adminRoutes from "./adminRoutes";
import skillRoutes from "./skillRoutes";
import safetyRoutes from "./safetyRoutes";
import businessRoutes from "./businessRoutes";
import offlineSyncRoutes from "./offlineSyncRoutes";
import documentRoutes from "./documentRoutes";
import verificationRoutes from "./verificationRoutes";
import aiRoutes from "./aiRoutes";
import notificationRoutes from "./notificationRoutes";
import productionRoutes from "./productionRoutes";
import uploadRoutes from "./uploadRoutes";
import chatRoutes from "./chatRoutes";
import devopsRoutes from "./devopsRoutes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "Part Time Pathways API is running", modules: ["geo-fence", "field-proof", "trust-score", "fraud-detection", "otp-completion", "safety-sos", "invoice", "ai-chat", "worker-ranking", "offline-sync", "face-verification", "pdf-contracts", "certificates", "notifications", "saved-filters", "shortlist", "calendar", "demo-mode", "pdf-reports", "refresh-token-auth", "cloud-storage", "booking-chat", "audit-logs", "docker-deploy", "postman-collection"] });
});

router.use("/auth", authRoutes);
router.use("/jobs", jobRoutes);
router.use("/applications", applicationRoutes);
router.use("/bookings", bookingRoutes);
router.use("/complaints", complaintRoutes);
router.use("/admin", adminRoutes);
router.use("/skills", skillRoutes);
router.use("/safety", safetyRoutes);
router.use("/business", businessRoutes);
router.use("/offline", offlineSyncRoutes);
router.use("/documents", documentRoutes);
router.use("/verification", verificationRoutes);
router.use("/ai", aiRoutes);
router.use("/notifications", notificationRoutes);
router.use("/production", productionRoutes);
router.use("/uploads", uploadRoutes);
router.use("/chat", chatRoutes);
router.use("/devops", devopsRoutes);

export default router;
