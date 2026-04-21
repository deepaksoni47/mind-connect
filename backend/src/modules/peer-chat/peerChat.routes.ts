import { Router } from "express";
import { peerAuthMiddleware } from "../peer-auth/peerAuth.middleware";
import { peerChatController } from "./peerChat.controller";

const router = Router();

/**
 * GET /peer/chats/:chatId/messages
 * Peer-only message history for assigned chats.
 */
router.get(
  "/chats/:chatId/messages",
  peerAuthMiddleware,
  peerChatController.listMessages,
);

export default router;
