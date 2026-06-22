import { Router } from "express";
import { manualFaceReview, verifyFaceForBooking } from "../controllers/verificationController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();
router.post("/bookings/:bookingId/face", protect, requireRoles("WORKER"), verifyFaceForBooking);
router.patch("/bookings/:bookingId/face/review", protect, requireRoles("WORK_GIVER", "ADMIN"), manualFaceReview);
export default router;
