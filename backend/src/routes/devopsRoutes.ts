import { Router } from "express";
import { demoReset, deploymentChecklist, productionReadiness } from "../controllers/devopsController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/readiness", productionReadiness);
router.get("/deployment-checklist", deploymentChecklist);
router.post("/demo-reset", protect, requireRoles("ADMIN"), demoReset);

export default router;
