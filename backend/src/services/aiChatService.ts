import { ChatSessionModel } from "../modules/chat/chat.model";
import { MessageModel } from "../modules/chat/message.model";
import { generateAiResponse } from "../modules/ai/ai.gateway";
import { AiChatRequest, AiChatResponse } from "../types";
import crypto from "crypto";

/**
 * Simple in-memory cache for request deduplication
 * Prevents duplicate requests for the same message within a short time window
 */
const requestCache = new Map<
  string,
  { timestamp: number; promise: Promise<AiChatResponse> }
>();
const CACHE_DURATION_MS = 5000; // 5 seconds

// Clean up old cache entries every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of requestCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION_MS) {
      requestCache.delete(key);
    }
  }
}, 60000);

/**
 * Generate a cache key from userId and message content
 */
function generateCacheKey(userId: string, message: string): string {
  return crypto
    .createHash("sha256")
    .update(`${userId}:${message}`)
    .digest("hex");
}

/**
 * AI chat service.
 *
 * In production, call an LLM provider (OpenAI, etc.) inside `generateReply`.
 * This skeleton returns a deterministic placeholder so tests can pass.
 */
export const aiChatService = {
  async processMessage(
    userId: string,
    payload: AiChatRequest,
  ): Promise<AiChatResponse> {
    // Generate cache key for deduplication
    const cacheKey = generateCacheKey(userId, payload.message);
    const now = Date.now();

    // Check if this exact request is already in progress
    const cached = requestCache.get(cacheKey);
    if (cached && now - cached.timestamp < CACHE_DURATION_MS) {
      console.log(`Deduplicating request for user ${userId}`);
      return cached.promise;
    }

    // Create the promise for this request
    const requestPromise = this._processMessageInternal(userId, payload);

    // Store in cache
    requestCache.set(cacheKey, {
      timestamp: now,
      promise: requestPromise,
    });

    // Clean up cache entry once promise completes
    requestPromise.finally(() => {
      setTimeout(() => requestCache.delete(cacheKey), CACHE_DURATION_MS);
    });

    return requestPromise;
  },

  async _processMessageInternal(
    userId: string,
    payload: AiChatRequest,
  ): Promise<AiChatResponse> {
    const existingSession = payload.sessionId
      ? await ChatSessionModel.findById(payload.sessionId).exec()
      : null;

    const chat =
      existingSession ??
      (await ChatSessionModel.create({
        type: "ai",
        participants: [
          { id: userId, role: "anonymous" },
          { id: "ai", role: "ai" },
        ],
        createdBy: { id: userId, role: "anonymous" },
        status: "active",
        riskLevel: 0,
      }));

    const message = await MessageModel.create({
      chatId: chat._id,
      senderType: "anonymous",
      content: payload.message,
    });

    const aiResult = await generateAiResponse(
      chat._id.toString(),
      message._id.toString(),
      payload.message,
      "anonymous",
    );

    let reply = aiResult.response;
    if (!aiResult.blocked) {
      const aiMessage = await MessageModel.create({
        chatId: chat._id,
        senderType: "ai",
        content: aiResult.response,
      });
      reply = aiMessage.content;
    }

    const riskLevel = mapRiskLevel(aiResult.riskLevel);

    return {
      sessionId: chat._id.toString(),
      reply,
      riskLevel,
    };
  },
};

function mapRiskLevel(level: number): "low" | "medium" | "high" {
  if (level >= 3) {
    return "high";
  }
  if (level >= 2) {
    return "medium";
  }
  return "low";
}
