import { Router } from "express";
import { dashboard, exportReport, fraudDashboard, listUsers, liveMapDashboard, reviewDashboard, summaryReportPdf, trustLeaderboard, updateUserStatus, verificationQueue, auditLogs, errorLogs, storageReviewQueue } from "../controllers/adminController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/dashboard", protect, requireRoles("ADMIN"), dashboard);
router.get("/users", protect, requireRoles("ADMIN"), listUsers);
router.patch("/users/:id/status", protect, requireRoles("ADMIN"), updateUserStatus);
router.get("/live-map", protect, requireRoles("ADMIN"), liveMapDashboard);
router.get("/fraud", protect, requireRoles("ADMIN"), fraudDashboard);
router.get("/trust-leaderboard", protect, requireRoles("ADMIN"), trustLeaderboard);
router.get("/reports/export", protect, requireRoles("ADMIN"), exportReport);
router.get("/review-dashboard", protect, requireRoles("ADMIN"), reviewDashboard);
router.get("/verification-queue", protect, requireRoles("ADMIN"), verificationQueue);
router.get("/reports/summary.pdf", protect, requireRoles("ADMIN"), summaryReportPdf);
router.get("/audit-logs", protect, requireRoles("ADMIN"), auditLogs);
router.get("/error-logs", protect, requireRoles("ADMIN"), errorLogs);
router.get("/storage-review", protect, requireRoles("ADMIN"), storageReviewQueue);

export default router;
