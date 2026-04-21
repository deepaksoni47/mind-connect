import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorEscalationController } from "./escalation.controller";

const router = Router();

/**
 * GET /counselor/escalations/pending
 * Returns pending escalations for counselors.
 */
router.get(
  "/escalations/pending",
  counselorAuthMiddleware,
  counselorEscalationController.listPending,
);

/**
 * POST /counselor/escalations/:chatId/accept
 * Accept an escalated case.
 */
router.post(
  "/escalations/:chatId/accept",
  counselorAuthMiddleware,
  counselorEscalationController.acceptEscalation,
);

export default router;
