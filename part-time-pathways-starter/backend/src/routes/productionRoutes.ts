import { Router } from "express";
import { addToShortlist, createSavedFilter, deleteSavedFilter, demoPackage, employerReliability, listSavedFilters, listShortlist, myCalendar, myPerformance, removeFromShortlist, suggestReplacementWorkers } from "../controllers/productionController";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/demo-package", demoPackage);
router.get("/saved-filters", protect, listSavedFilters);
router.post("/saved-filters", protect, createSavedFilter);
router.delete("/saved-filters/:id", protect, deleteSavedFilter);
router.get("/shortlist", protect, listShortlist);
router.post("/shortlist", protect, addToShortlist);
router.delete("/shortlist/:id", protect, removeFromShortlist);
router.get("/replacement-workers/:jobId", protect, suggestReplacementWorkers);
router.get("/calendar", protect, myCalendar);
router.get("/performance/me", protect, myPerformance);
router.get("/employers/:id/reliability", employerReliability);

export default router;
