import { Router } from "express";
import { bookingContractPdf, workerCertificatePdf } from "../controllers/documentController";
import { protect } from "../middleware/auth";

const router = Router();
router.get("/contracts/:bookingId.pdf", protect, bookingContractPdf);
router.get("/certificates/me.pdf", protect, workerCertificatePdf);
router.get("/certificates/:userId.pdf", protect, workerCertificatePdf);
export default router;
