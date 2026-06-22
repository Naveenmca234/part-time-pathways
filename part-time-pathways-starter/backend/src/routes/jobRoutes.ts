import { Router } from "express";
import { createJob, deleteJob, getJob, listJobs, recommendedJobs, updateJob } from "../controllers/jobController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/", listJobs);
router.get("/recommended", protect, requireRoles("WORKER"), recommendedJobs);
router.get("/:id", getJob);
router.post("/", protect, requireRoles("WORK_GIVER"), createJob);
router.patch("/:id", protect, requireRoles("WORK_GIVER", "ADMIN"), updateJob);
router.delete("/:id", protect, requireRoles("WORK_GIVER", "ADMIN"), deleteJob);

export default router;
