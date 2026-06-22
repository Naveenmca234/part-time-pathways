import { Router } from "express";
import { allComplaints, createComplaint, myComplaints, replyComplaint } from "../controllers/complaintController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.post("/", protect, createComplaint);
router.get("/my", protect, myComplaints);
router.get("/admin", protect, requireRoles("ADMIN"), allComplaints);
router.patch("/:id/reply", protect, requireRoles("ADMIN"), replyComplaint);

export default router;
