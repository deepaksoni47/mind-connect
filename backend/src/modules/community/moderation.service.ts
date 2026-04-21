import { moderatorService } from "../moderator/moderator.service";
import {
  fallbackRiskScore,
  mapSeverityToLevel,
} from "../moderator/risk.interpreter";
import { PublicPostModel } from "./post.model";
import { ModerationLogModel } from "./moderation.model";

const REJECT_PATTERNS = [
  /\bhow to\b.*\b(kill|harm|cut)\b/i,
  /\bmethods?\b.*\bself harm\b/i,
  /\bgraphic\b/i,
  /\bbleed(ing)?\b/i,
  /\bromanticiz(e|ing)\b.*\bsuicide\b/i,
  /\bwant to die\b/i,
];

const APPROVE_PATTERNS = [
  /\bhelped me\b/i,
  /\bwhat worked\b/i,
  /\bcoping\b/i,
  /\brecovery\b/i,
  /\bI got better\b/i,
  /\bthings improved\b/i,
  /\bsmall steps\b/i,
];

export type ModerationDecision = {
  status: "approved" | "rejected" | "pending";
  reason: string;
  aiSignals: string[];
  aiSeverityScore: number;
  finalDecision: "approved" | "rejected" | "needs_review";
};

function matchesAny(content: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(content));
}

function buildModerationText(post: {
  title?: string;
  description?: string;
  content: string;
  tags?: string[];
}): string {
  return [post.title, post.description, post.content, post.tags?.join(" ")]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join("\n");
}

export const moderationService = {
  async moderatePost(postId: string): Promise<ModerationDecision | null> {
    const post = await PublicPostModel.findById(postId).exec();
    if (!post) {
      return null;
    }

    const moderationText = buildModerationText(post);

    const aiOutput = await moderatorService.analyzeMessage({
      message: moderationText,
      history: [],
      currentRiskLevel: 0,
    });

    const fallback = fallbackRiskScore(moderationText);
    const aiSeverityScore = aiOutput?.severity_score ?? fallback.score;
    const aiSignals = aiOutput?.signals ?? fallback.signals;
    const riskLevel = mapSeverityToLevel(aiSeverityScore);

    let status: ModerationDecision["status"] = "pending";
    let reason = "Requires human review";
    let finalDecision: ModerationDecision["finalDecision"] = "needs_review";

    if (matchesAny(moderationText, REJECT_PATTERNS) || riskLevel >= 3) {
      status = "rejected";
      reason = "Content violates safety rules";
      finalDecision = "rejected";
    } else if (
      matchesAny(moderationText, APPROVE_PATTERNS) &&
      riskLevel <= 1
    ) {
      status = "approved";
      reason = "Recovery-oriented content";
      finalDecision = "approved";
    }

    post.moderationStatus = status;
    post.moderationReason = reason;
    post.publishedAt = status === "approved" ? new Date() : undefined;
    await post.save();

    await ModerationLogModel.create({
      postId: post._id,
      aiSignals,
      aiSeverityScore,
      finalDecision,
      reviewedBy: null,
    });

    return { status, reason, aiSignals, aiSeverityScore, finalDecision };
  },
};
