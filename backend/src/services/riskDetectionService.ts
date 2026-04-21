import { RiskLevel } from "../types";
import { logger } from "../utils";

/**
 * Keyword-based risk detection placeholder.
 * Replace with an ML model or external API in production.
 */
const HIGH_RISK_KEYWORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "self-harm",
  "cutting myself",
  "overdose",
  "don't want to live",
];

const MEDIUM_RISK_KEYWORDS = [
  "hopeless",
  "worthless",
  "can't go on",
  "nobody cares",
  "alone",
  "give up",
];

export const riskDetectionService = {
  assess(message: string): RiskLevel {
    const lower = message.toLowerCase();

    if (HIGH_RISK_KEYWORDS.some((kw) => lower.includes(kw))) {
      logger.warn("HIGH risk detected", {
        metadata: { snippet: lower.slice(0, 60) },
      });
      return "high";
    }
    if (MEDIUM_RISK_KEYWORDS.some((kw) => lower.includes(kw))) {
      logger.info("MEDIUM risk detected");
      return "medium";
    }
    return "low";
  },

  suggestActions(level: RiskLevel): string[] {
    switch (level) {
      case "high":
        return [
          "show_helplines",
          "suggest_counselor",
          "escalate_to_crisis_team",
        ];
      case "medium":
        return ["suggest_peer", "offer_breathing_exercise"];
      default:
        return [];
    }
  },
};
