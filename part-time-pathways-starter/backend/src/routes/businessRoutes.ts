import { Router } from "express";
import { applyReferral, chooseSubscriptionPlan, completeTraining, getSubscriptionPlans, myReferral, trainingList } from "../controllers/businessController";
import { protect } from "../middleware/auth";

const router = Router();
router.get("/plans", getSubscriptionPlans);
router.post("/plans/choose", protect, chooseSubscriptionPlan);
router.get("/referral/my", protect, myReferral);
router.post("/referral/apply", protect, applyReferral);
router.get("/training", trainingList);
router.post("/training/:moduleId/complete", protect, completeTraining);
export default router;
