import { Router } from "express";
import { z } from "zod";
import { chatController } from "./chat.controller";
import { authenticate, validate } from "../../middlewares";

const router = Router();

const createChatSchema = z.object({
  type: z.enum(["ai", "peer", "counselor"]),
});

const messageSchema = z.object({
  content: z.string().min(1).max(4000),
});

/**
 * POST /chats
 * Create a new chat session.
 */
router.post(
  "/",
  authenticate,
  validate(createChatSchema),
  chatController.createChat,
);

/**
 * GET /chats/my-sessions
 * Fetch active or scheduled counselor sessions for the caller.
 */
router.get("/my-sessions", authenticate, chatController.listUserUpcomingSessions);

/**
 * GET /chats/:chatId
 * Fetch chat metadata (participants only).
 */
router.get("/:chatId", authenticate, chatController.getChat);

/**
 * GET /chats/:chatId/messages
 * Paginated message fetch (default limit 20).
 */
router.get("/:chatId/messages", authenticate, chatController.listMessages);

/**
 * POST /chats/:chatId/messages
 * Send a message to an active chat.
 */
router.post(
  "/:chatId/messages",
  authenticate,
  validate(messageSchema),
  chatController.sendMessage,
);

/**
 * POST /chats/:chatId/end
 * End chat (creator or system).
 */
router.post("/:chatId/end", authenticate, chatController.endChat);

export default router;
