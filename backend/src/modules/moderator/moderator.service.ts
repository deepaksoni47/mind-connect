import { type ModeratorOutput } from "./moderator.schema";
import { parseModeratorOutput } from "./moderator.validator";

export type ModeratorInput = {
  message: string;
  history: Array<{ role: string; content: string }>;
  currentRiskLevel: number;
};

export const moderatorService = {
  async analyzeMessage(input: ModeratorInput): Promise<ModeratorOutput | null> {
    const raw = await callModeratorLLM(input);
    if (!raw) {
      return null;
    }
    return parseModeratorOutput(raw);
  },
};

async function callModeratorLLM(input: ModeratorInput): Promise<string | null> {
  // Placeholder for LLM integration. This returns JSON only.
  const text = input.message.toLowerCase();
  const signals: string[] = [];

  if (text.includes("hopeless") || text.includes("worthless")) {
    signals.push("hopelessness");
  }
  if (text.includes("end it") || text.includes("give up")) {
    signals.push("self_harm_ideation");
  }

  if (signals.length === 0) {
    return JSON.stringify({
      signals: [],
      severity_score: 10,
      confidence: 0.55,
      explanation: "No strong risk markers detected.",
    });
  }

  return JSON.stringify({
    signals,
    severity_score: signals.includes("self_harm_ideation") ? 85 : 55,
    confidence: 0.72,
    explanation: "Detected language that suggests elevated distress.",
  });
}
