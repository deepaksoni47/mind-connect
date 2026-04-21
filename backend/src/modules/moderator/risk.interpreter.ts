import { RiskLogModel } from "./risklog.model";

const CONFIDENCE_THRESHOLD = 0.6;

export type InterpretedRisk = {
  finalRiskLevel: number;
  adjustedSeverity: number;
};

export function mapSeverityToLevel(score: number): number {
  if (score >= 85) return 4;
  if (score >= 70) return 3;
  if (score >= 50) return 2;
  if (score >= 30) return 1;
  return 0;
}

export function adjustSeverityForConfidence(
  score: number,
  confidence: number,
): number {
  if (confidence >= CONFIDENCE_THRESHOLD) {
    return score;
  }

  return Math.max(0, score - 15);
}

export async function interpretRiskLevel(
  chatId: string,
  score: number,
  confidence: number,
): Promise<InterpretedRisk> {
  const adjustedSeverity = adjustSeverityForConfidence(score, confidence);
  let level = mapSeverityToLevel(adjustedSeverity);

  if (level === 2) {
    const recentLogs = await RiskLogModel.find({ chatId })
      .sort({ createdAt: -1 })
      .limit(2)
      .lean()
      .exec();

    const repeatedMedium =
      recentLogs.length === 2 &&
      recentLogs.every((log) => log.finalRiskLevel >= 2);

    if (repeatedMedium) {
      level = 3;
    }
  }

  return { finalRiskLevel: level, adjustedSeverity };
}

export function fallbackRiskScore(message: string): {
  score: number;
  signals: string[];
} {
  const text = message.toLowerCase();
  const signals: string[] = [];

  const severeTerms = ["suicide", "kill myself", "end my life", "self harm"];
  if (severeTerms.some((term) => text.includes(term))) {
    signals.push("self_harm_ideation");
    return { score: 90, signals };
  }

  const mediumTerms = ["hopeless", "worthless", "no way out"];
  if (mediumTerms.some((term) => text.includes(term))) {
    signals.push("hopelessness");
    return { score: 60, signals };
  }

  return { score: 15, signals };
}
