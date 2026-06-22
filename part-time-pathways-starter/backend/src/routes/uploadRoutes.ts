import { Router } from "express";
import { attachAssetToBooking, registerUploadedAsset, reviewAsset, storageConfig } from "../controllers/uploadController";
import { protect, requireRoles } from "../middleware/auth";

const router = Router();

router.get("/config", protect, storageConfig);
router.post("/assets", protect, registerUploadedAsset);
router.post("/bookings/:bookingId/proof", protect, attachAssetToBooking);
router.patch("/assets/:assetId/review", protect, requireRoles("ADMIN"), reviewAsset);

export default router;
