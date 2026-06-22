import { Router } from "express";
import { aiChat, demandForecast, rankWorkersForJob, smartJobRecommendations } from "../controllers/aiController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();
router.post("/chat", protect, aiChat);
router.get("/recommendations/jobs", protect, requireRoles("WORKER", "ADMIN"), smartJobRecommendations);
router.get("/rank-workers/:jobId", protect, requireRoles("WORK_GIVER", "ADMIN"), rankWorkersForJob);
router.get("/demand-forecast", protect, requireRoles("ADMIN"), demandForecast);
export default router;
