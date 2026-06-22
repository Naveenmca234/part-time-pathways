import { Router } from "express";
import { applyJob, jobApplications, myApplications, updateApplicationStatus } from "../controllers/applicationController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.post("/:jobId/apply", protect, requireRoles("WORKER"), applyJob);
router.get("/my", protect, requireRoles("WORKER"), myApplications);
router.get("/job/:jobId", protect, requireRoles("WORK_GIVER", "ADMIN"), jobApplications);
router.patch("/:id/status", protect, requireRoles("WORK_GIVER", "ADMIN"), updateApplicationStatus);

export default router;
