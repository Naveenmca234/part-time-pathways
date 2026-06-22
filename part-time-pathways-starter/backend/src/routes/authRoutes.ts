import { Router } from "express";
import { demoLogin, forgotPassword, login, logout, me, refresh, register, resetPassword } from "../controllers/authController";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", protect, logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/demo-login/:role", demoLogin);
router.get("/me", protect, me);

export default router;
