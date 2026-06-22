import { Router } from "express";
import { listMessages, markBookingRead, sendMessage, unreadCount } from "../controllers/chatController";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/unread-count", protect, unreadCount);
router.get("/:bookingId/messages", protect, listMessages);
router.post("/messages", protect, sendMessage);
router.patch("/:bookingId/read", protect, markBookingRead);

export default router;
