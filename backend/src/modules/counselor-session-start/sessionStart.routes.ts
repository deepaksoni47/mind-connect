import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { sessionStartController } from "./sessionStart.controller";

const router = Router();

/**
 * POST /counselor/sessions/:sessionId/start
 * Fallback session start when sockets are unavailable.
 */
router.post(
  "/sessions/:sessionId/start",
  counselorAuthMiddleware,
  sessionStartController.startSession,
);

export default router;
