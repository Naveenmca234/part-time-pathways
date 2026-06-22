import { Router } from "express";
import { listSkillTests, myBadges, submitSkillTest } from "../controllers/skillController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/tests", protect, listSkillTests);
router.post("/tests/submit", protect, requireRoles("WORKER"), submitSkillTest);
router.get("/badges/my", protect, requireRoles("WORKER"), myBadges);

export default router;
