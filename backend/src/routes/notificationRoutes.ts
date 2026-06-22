import { Router } from "express";
import { listNotifications, markAllNotificationsRead, markNotificationRead, notificationStream } from "../controllers/notificationController";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/", protect, listNotifications);
router.get("/stream", protect, notificationStream);
router.patch("/read-all", protect, markAllNotificationsRead);
router.patch("/:id/read", protect, markNotificationRead);

export default router;
