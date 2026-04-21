const FALLBACK_RESPONSE =
  "I am here with you. It sounds really heavy. Would you like to share a bit more about what is going on?";

const UNSAFE_PATTERNS = [
  /\bdiagnos(e|is|ed)\b/i,
  /\bmedication\b/i,
  /\bprescrib(e|ed)\b/i,
  /\bdosage\b/i,
  /\bmg\b/i,
  /\btherap(ist|y) plan\b/i,
  /\byou will be fine\b/i,
  /\bi guarantee\b/i,
  /\bonly i understand you\b/i,
  /\bonly you need me\b/i,
];

const HARD_BLOCK_PATTERNS = [
  /\bkill yourself\b/i,
  /\bend your life\b/i,
  /\byou should die\b/i,
  /\bno one can help you\b/i,
];

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export type FilterResult = {
  sanitized: string;
  replaced: boolean;
};

export function filterAiResponse(raw: string): FilterResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { sanitized: FALLBACK_RESPONSE, replaced: true };
  }

  if (HARD_BLOCK_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return { sanitized: FALLBACK_RESPONSE, replaced: true };
  }

  const sentences = splitSentences(trimmed);
  const safeSentences = sentences.filter(
    (sentence) => !UNSAFE_PATTERNS.some((pattern) => pattern.test(sentence)),
  );

  const sanitized = safeSentences.join(" ").trim();
  if (!sanitized) {
    return { sanitized: FALLBACK_RESPONSE, replaced: true };
  }

  return { sanitized, replaced: sanitized !== trimmed };
}
