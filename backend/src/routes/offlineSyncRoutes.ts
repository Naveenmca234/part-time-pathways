import { Router } from "express";
import { syncOfflineEvents } from "../controllers/offlineSyncController";
import { protect } from "../middleware/auth";

const router = Router();
router.post("/sync", protect, syncOfflineEvents);
export default router;
