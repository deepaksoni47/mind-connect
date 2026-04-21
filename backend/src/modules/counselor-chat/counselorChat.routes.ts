import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorChatController } from "./counselorChat.controller";

const router = Router();

/**
 * GET /counselor/sessions/:sessionId/messages
 * Returns counselor session messages.
 */
router.get(
  "/sessions/:sessionId/messages",
  counselorAuthMiddleware,
  counselorChatController.listMessages,
);

export default router;
