import { Router } from "express";
import {
  addProofImage,
  addRoutePoint,
  agreeToJob,
  checkIn,
  checkOut,
  completeBooking,
  generateCompletionOtp,
  getBookingIntelligence,
  myBookings,
  verifyCompletionOtp,
  verifyProofImage
} from "../controllers/bookingController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/my", protect, myBookings);
router.get("/:id/intelligence", protect, getBookingIntelligence);
router.patch("/:id/agree", protect, requireRoles("WORKER"), agreeToJob);
router.patch("/:id/check-in", protect, requireRoles("WORKER"), checkIn);
router.post("/:id/route-points", protect, requireRoles("WORKER"), addRoutePoint);
router.post("/:id/proof-images", protect, requireRoles("WORKER"), addProofImage);
router.patch("/:id/proof-images/:proofId/verify", protect, requireRoles("WORK_GIVER", "ADMIN"), verifyProofImage);
router.patch("/:id/check-out", protect, requireRoles("WORKER"), checkOut);
router.post("/:id/completion-otp", protect, requireRoles("WORK_GIVER"), generateCompletionOtp);
router.patch("/:id/verify-completion", protect, requireRoles("WORKER"), verifyCompletionOtp);
router.patch("/:id/complete", protect, requireRoles("WORK_GIVER", "ADMIN"), completeBooking);

export default router;
