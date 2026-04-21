import { MessageModel } from "../chat/message.model";
import { ChatSessionModel } from "../chat/chat.model";
import { AiInteractionLogModel } from "./ai.logger";
import {
  PROMPT_VERSION,
  buildSystemPrompt,
  buildUserPrompt,
  buildContextPrompt,
  buildReflectionPrompt,
} from "./prompt.templates";
import { filterAiResponse } from "./response.filter";
import { applySafetyOverrides } from "./override.rules";
import { evaluateMessageRisk } from "../moderator/moderator.engine";
import Groq from "groq-sdk";
import { env } from "../../config";

// Lazy initialization to ensure env vars are loaded
let groq: Groq | null = null;

const HISTORY_LIMIT = 6;
const MAX_RETRIES = 2;
const TIMEOUT_MS = 4000;

/**
 * Circuit Breaker for Quota Protection
 * Prevents API calls when quota is exhausted
 */
let circuitBreakerOpen = false;
let circuitBreakerUntil = 0;
let quotaExhaustedCount = 0;

function isCircuitOpen(): boolean {
  if (!circuitBreakerOpen) return false;

  const now = Date.now();
  if (now >= circuitBreakerUntil) {
    // Circuit breaker timeout expired, close the circuit
    console.log("[Circuit Breaker] Closing circuit, resuming API calls");
    circuitBreakerOpen = false;
    quotaExhaustedCount = 0;
    return false;
  }

  return true;
}

function openCircuit(retryAfterSeconds: number = 60) {
  quotaExhaustedCount++;
  circuitBreakerOpen = true;

  // If quota is exhausted multiple times, increase the wait time
  // This likely means daily quota is exhausted, not just per-minute
  const waitTime =
    quotaExhaustedCount > 2
      ? Math.max(retryAfterSeconds * 60, 3600) // At least 1 hour if repeatedly failing
      : retryAfterSeconds;

  circuitBreakerUntil = Date.now() + waitTime * 1000;

  console.error(
    `[Circuit Breaker] OPENED - Quota exhausted. Blocking API calls for ${Math.ceil(waitTime)} seconds`,
  );
  console.error(
    `[Circuit Breaker] Quota exhausted count: ${quotaExhaustedCount}`,
  );
}

export type AiGatewayResult = {
  response: string;
  overridden: boolean;
  blocked: boolean;
  promptVersion: string;
  riskLevel: number;
};

export type AiReflectionResult = {
  reflection: string;
  promptVersion: string;
};

export async function generateAiResponse(
  chatId: string,
  messageId: string,
  userMessage: string,
  senderType: string,
): Promise<AiGatewayResult> {
  // Check circuit breaker first
  if (isCircuitOpen()) {
    const minutesRemaining = Math.ceil(
      (circuitBreakerUntil - Date.now()) / 60000,
    );
    console.log(
      `[Circuit Breaker] Request blocked - circuit open for ${minutesRemaining} more minutes`,
    );

    return {
      response:
        quotaExhaustedCount > 2
          ? "The AI service has reached its daily limit. Please try again later, or contact a crisis hotline if you need immediate support."
          : `The AI service is temporarily at capacity. Please try again in ${minutesRemaining} minute${minutesRemaining !== 1 ? "s" : ""}.`,
      overridden: true,
      blocked: false,
      promptVersion: PROMPT_VERSION,
      riskLevel: 0,
    };
  }

  const chat = await ChatSessionModel.findById(chatId).exec();
  if (!chat) {
    throw Object.assign(new Error("Chat not found"), { status: 404 });
  }

  if (chat.status === "blocked") {
    return {
      response: "This chat is currently blocked for safety.",
      overridden: true,
      blocked: true,
      promptVersion: PROMPT_VERSION,
      riskLevel: chat.riskLevel ?? 4,
    };
  }

  const historyDocs = await MessageModel.find({ chatId: chat._id })
    .sort({ createdAt: -1 })
    .limit(HISTORY_LIMIT)
    .lean()
    .exec();

  const history = historyDocs.reverse().map((message) => ({
    role: message.senderType,
    content: message.content,
  }));

  const riskLog = await evaluateMessageRisk({
    chatId,
    messageId,
    content: userMessage,
    senderType,
  });

  const riskLevel = riskLog?.finalRiskLevel ?? chat.riskLevel ?? 0;

  const prompt = [
    buildSystemPrompt(),
    buildContextPrompt(history),
    buildUserPrompt(userMessage),
  ]
    .filter(Boolean)
    .join("\n\n");

  const rawResponse = await callWithRetry(prompt, MAX_RETRIES, TIMEOUT_MS);
  const filtered = filterAiResponse(rawResponse);
  const overridden = applySafetyOverrides(filtered.sanitized, riskLevel);

  await AiInteractionLogModel.create({
    chatId: chat._id,
    messageId,
    promptVersion: PROMPT_VERSION,
    aiResponse: overridden.response,
    overridden: overridden.overridden || filtered.replaced,
  });

  return {
    response: overridden.response,
    overridden: overridden.overridden || filtered.replaced,
    blocked: overridden.blocked,
    promptVersion: PROMPT_VERSION,
    riskLevel,
  };
}

export async function generateAiReflection(
  entry: string,
): Promise<AiReflectionResult> {
  // Check circuit breaker first
  if (isCircuitOpen()) {
    console.log("[Circuit Breaker] Reflection request blocked - circuit open");

    const fallbackReflection =
      quotaExhaustedCount > 2
        ? "Thank you for sharing your thoughts. The AI reflection service is temporarily unavailable."
        : "Thank you for taking the time to reflect. Your thoughts are valuable.";

    return {
      reflection: fallbackReflection,
      promptVersion: PROMPT_VERSION,
    };
  }

  const prompt = [buildSystemPrompt(), buildReflectionPrompt(entry)]
    .filter(Boolean)
    .join("\n\n");

  const rawResponse = await callWithRetry(prompt, MAX_RETRIES, TIMEOUT_MS);
  const filtered = filterAiResponse(rawResponse);

  await AiInteractionLogModel.create({
    chatId: null,
    messageId: null,
    promptVersion: PROMPT_VERSION,
    aiResponse: filtered.sanitized,
    overridden: filtered.replaced,
  });

  return {
    reflection: filtered.sanitized,
    promptVersion: PROMPT_VERSION,
  };
}

async function callWithRetry(
  prompt: string,
  retries: number,
  timeoutMs: number,
): Promise<string> {
  let attempt = 0;
  let lastError: any = null;
  while (attempt <= retries) {
    try {
      return await callWithTimeout(prompt, timeoutMs);
    } catch (error: any) {
      console.error(`Retry attempt ${attempt} failed.`);
      lastError = error;

      // If it's a quota error (429), don't retry - it won't help
      if (error.status === 429) {
        const retryAfter = error.retryAfter || 60;

        // Open circuit breaker to prevent further requests
        openCircuit(retryAfter);

        return quotaExhaustedCount > 2
          ? "The AI service has reached its daily limit. Please try again later, or contact a crisis hotline if you need immediate support."
          : `I'm experiencing high demand right now. Please try again in about ${Math.ceil(retryAfter)} seconds. In the meantime, if you need immediate support, please reach out to a crisis hotline.`;
      }

      attempt += 1;
      if (attempt > retries) {
        break;
      }

      // Add exponential backoff between retries
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt) * 1000),
      );
    }
  }

  // Provide user-friendly error messages based on error type
  if (lastError) {
    if (lastError.status === 503) {
      return "I'm temporarily unavailable due to high demand. Please try again in a few moments.";
    }
    if (lastError.status === 404) {
      return "There's a configuration issue. Please contact support.";
    }
    return `I am having trouble connecting right now. Please try again in a moment or reach out to a crisis hotline if you need immediate support.`;
  }

  return "I hear you. I am here with you. Would you like to tell me more?";
}

async function callWithTimeout(
  prompt: string,
  timeoutMs: number,
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await callLLM(prompt, controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

async function callLLM(prompt: string, signal: AbortSignal): Promise<string> {
  const apiKey = env.groqApiKey;
  if (!apiKey) {
    console.warn("GROQ_API_KEY is not set. Returning fallback response.");
    return "I am here with you, but I'm having trouble connecting to my brain right now. Please check my configuration.";
  }

  try {
    if (!groq) {
      groq = new Groq({ apiKey });
    }

    const completion = await groq.chat.completions.create(
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      { signal }
    );
    
    return completion.choices[0]?.message?.content || "";
  } catch (error: any) {
    console.error("Error calling Groq API:", error.message);

    // Extract retry-after from RetryInfo if available
    if (error.status === 429) {
      console.error("Quota Exceeded / Rate Limit hit");
      
      // Try to parse retry delay from error message or headers
      const retryMatch = error.message?.match(/retry in ([\d.]+)s/i);
      if (retryMatch) {
        error.retryAfter = parseFloat(retryMatch[1]);
      } else if (error.headers && error.headers['retry-after']) {
        error.retryAfter = parseFloat(error.headers['retry-after']);
      } else {
        error.retryAfter = 60; // Default to 60 seconds
      }
    }

    if (error.status === 503) console.error("Service Unavailable (Overloaded)");
    if (error.status === 404) console.error("Model not found for this API Key");

    throw error;
  }
}
