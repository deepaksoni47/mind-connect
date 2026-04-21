import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorSessionEndController } from "./sessionEnd.controller";

const router = Router();

/**
 * POST /counselor/sessions/:sessionId/end
 * End an active counselor session.
 */
router.post(
  "/sessions/:sessionId/end",
  counselorAuthMiddleware,
  counselorSessionEndController.endSession,
);

export default router;
