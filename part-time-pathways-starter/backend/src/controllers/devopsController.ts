import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { writeAuditLog } from "../utils/audit";

export const productionReadiness = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    readiness: {
      backend: ["TypeScript Express API", "JWT + refresh token", "rate limit", "audit logs", "error logs", "MongoDB Atlas ready", "Dockerfile ready"],
      mobile: ["Expo app", "APK build guide", "offline sync flow", "geo proof", "demo mode"],
      website: ["Next.js landing", "admin review", "deployment guide", "Vercel ready"],
      integrations: ["Cloudinary/Supabase storage ready", "SSE notification stream", "booking chat", "Postman collection"],
      finalStage: "FEATURE COMPLETE - focus on testing, deployment, and presentation"
    }
  });
});

export const deploymentChecklist = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    checklist: [
      "Create MongoDB Atlas cluster and update MONGODB_URI",
      "Create Cloudinary upload preset and update CLOUDINARY_* variables",
      "Deploy backend on Render/Railway using backend/Dockerfile or npm scripts",
      "Deploy website on Vercel with NEXT_PUBLIC_API_URL",
      "Build Android APK using EAS build",
      "Import docs/postman/Part-Time-Pathways.postman_collection.json",
      "Run demo logins and verify worker -> giver -> admin flow"
    ]
  });
});

export const demoReset = asyncHandler(async (req: Request, res: Response) => {
  await writeAuditLog(req, { module: "DEMO", action: "DEMO_RESET_REQUESTED", status: "INFO" });
  res.json({
    success: true,
    message: "Safe demo reset instruction generated. To fully reset data, run npm run seed on backend after confirming database backup.",
    command: "cd backend && npm run seed",
    warning: "This intentionally does not wipe data through API to avoid accidental production deletion."
  });
});
