import { Router } from "express";
import rateLimit from "express-rate-limit";
import { chatController } from "../controllers";
import { anonymousAuth, validate } from "../middlewares";
import { AiChatRequestSchema } from "../types";

const router = Router();

/**
 * Rate limiter specifically for AI chat to prevent quota exhaustion
 * Allows 10 requests per minute per user
 */
const aiChatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // limit each user to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error:
      "Too many AI chat requests. Please wait a moment before trying again.",
  },
  // Use userId from request for better rate limiting per user
  keyGenerator: (req) => {
    return req.user?.userId || req.ip || "anonymous";
  },
});

/**
 * POST /chat/ai
 * Send a message to the AI chat and receive a risk-aware reply.
 */
router.post(
  "/ai",
  anonymousAuth,
  aiChatLimiter,
  validate(AiChatRequestSchema),
  chatController.sendAiMessage,
);

export default router;
