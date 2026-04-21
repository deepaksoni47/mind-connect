import { MessageModel } from "../chat/message.model";
import { ChatSessionModel } from "../chat/chat.model";
import { moderatorService } from "./moderator.service";
import { fallbackRiskScore, interpretRiskLevel } from "./risk.interpreter";
import { applyEscalation } from "./escalation.engine";
import { RiskLogModel, type RiskLogDocument } from "./risklog.model";
import { chatEvents } from "../chat/chat.events";

const HISTORY_LIMIT = 6;

type EvaluatePayload = {
  chatId: string;
  messageId: string;
  content: string;
  senderType: string;
};

export async function evaluateMessageRisk(
  payload: EvaluatePayload,
): Promise<RiskLogDocument | null> {
  if (payload.senderType === "ai" || payload.senderType === "system") {
    return null;
  }

  const existing = await RiskLogModel.findOne({
    messageId: payload.messageId,
  }).exec();
  if (existing) {
    return existing;
  }

  const chat = await ChatSessionModel.findById(payload.chatId).exec();
  if (!chat) {
    return null;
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

  const aiOutput = await moderatorService.analyzeMessage({
    message: payload.content,
    history,
    currentRiskLevel: chat.riskLevel ?? 0,
  });

  const fallback = fallbackRiskScore(payload.content);
  const severityScore = aiOutput?.severity_score ?? fallback.score;
  const confidence = aiOutput?.confidence ?? 0.4;
  const aiSignals = aiOutput?.signals ?? fallback.signals;

  const interpreted = await interpretRiskLevel(
    chat._id.toString(),
    severityScore,
    confidence,
  );

  const escalation = await applyEscalation(
    chat._id.toString(),
    payload.messageId,
    interpreted.finalRiskLevel,
  );

  if (interpreted.finalRiskLevel >= 3) {
    chatEvents.emit("chat:risk:escalated", {
      chatId: chat._id.toString(),
      riskLevel: interpreted.finalRiskLevel,
    });
  }

  return RiskLogModel.create({
    chatId: chat._id,
    messageId: payload.messageId,
    aiSignals,
    aiSeverityScore: severityScore,
    aiConfidence: confidence,
    finalRiskLevel: interpreted.finalRiskLevel,
    systemAction: escalation.action,
  });
}
