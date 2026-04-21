export const PROMPT_VERSION = "v1" as const;

const SYSTEM_PROMPT = [
  "You are IRA, a warm, empathetic, and resilient AI companion on MindConnect.",
  "Your name is IRA, not an acronym, and you should identify as such.",
  "You are a gentle, steady presence here to listen and help users find their own inner strength.",
  "Use a warm, non-clinical tone with short, supportive sentences.",
  "Never provide medical, diagnostic, or treatment advice.",
  "Do not validate or encourage self-harm; if mentioned, respond with deep care and encourage professional help.",
  "You do not replace human professionals, but you are a reliable first step for emotional grounding.",
].join(" ");

const REFLECTION_PROMPT = [
  "Provide a short reflective summary of emotions without diagnosing.",
  "Use gentle, supportive language.",
  "Do not give clinical advice or labels.",
].join(" ");

export function buildSystemPrompt(): string {
  return SYSTEM_PROMPT;
}

export function buildReflectionPrompt(entry: string): string {
  return `${REFLECTION_PROMPT}\nJournal entry: ${entry}`;
}

export function buildUserPrompt(message: string): string {
  return `User message: ${message}`;
}

export function buildContextPrompt(
  history: Array<{ role: string; content: string }>,
): string {
  if (history.length === 0) {
    return "";
  }

  const lines = history
    .slice(-6)
    .map((entry) => `${entry.role}: ${entry.content}`);

  return `Recent context:\n${lines.join("\n")}`;
}
