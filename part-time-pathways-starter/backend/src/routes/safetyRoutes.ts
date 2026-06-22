import { Router } from "express";
import { createSafetyAlert, mySafetyAlerts, resolveSafetyAlert } from "../controllers/safetyController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.post("/alerts", protect, requireRoles("WORKER"), createSafetyAlert);
router.get("/alerts", protect, mySafetyAlerts);
router.patch("/alerts/:id/resolve", protect, requireRoles("ADMIN"), resolveSafetyAlert);

export default router;
