import { ChatSessionModel } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { chatEvents } from "../chat/chat.events";
import { crisisProtocol } from "./crisis.protocol";
import { recordAuditEvent } from "../../shared/observability";

export type EscalationAction =
  | "none"
  | "passive_monitoring"
  | "show_helpline_banner"
  | "override_ai_and_suggest_counselor"
  | "block_chat_and_show_emergency_resources";

export type EscalationResult = {
  action: EscalationAction;
  chatStatus: "scheduled" | "active" | "ended" | "blocked";
};

export async function applyEscalation(
  chatId: string,
  messageId: string,
  riskLevel: number,
): Promise<EscalationResult> {
  const chat = await ChatSessionModel.findById(chatId).exec();
  if (!chat) {
    throw Object.assign(new Error("Chat not found"), { status: 404 });
  }

  const now = new Date();
  chat.riskLevel = Math.max(chat.riskLevel ?? 0, riskLevel);
  chat.lastEvaluatedAt = now;

  if (riskLevel >= 3) {
    await MessageModel.updateOne(
      { _id: messageId },
      { $set: { flagged: true } },
    ).exec();
  }

  let action: EscalationAction = "none";

  if (riskLevel === 1) {
    action = "passive_monitoring";
  } else if (riskLevel === 2) {
    action = "show_helpline_banner";
  } else if (riskLevel === 3) {
    action = "override_ai_and_suggest_counselor";
  } else if (riskLevel >= 4) {
    action = "block_chat_and_show_emergency_resources";
  }

  if (riskLevel >= 4 && chat.status !== "blocked") {
    await recordAuditEvent({
      eventType: "safety_block",
      entityType: "chat",
      entityId: chat._id.toString(),
      metadata: {
        riskLevel,
        action,
      },
    });

    chatEvents.emit("chat:status:before", {
      chatId: chat._id.toString(),
      nextStatus: "blocked",
      reason: "risk_level_4",
    });

    chat.status = "blocked";
    chat.endedAt = now;
    chatEvents.emit("chat:blocked", {
      chatId: chat._id.toString(),
      status: "blocked",
      endedAt: now.toISOString(),
      reason: "risk_level_4",
      message: crisisProtocol.emergencyResources,
    });
  }

  await chat.save();

  if (riskLevel >= 3) {
    await recordAuditEvent({
      eventType: "safety_escalation",
      entityType: "chat",
      entityId: chat._id.toString(),
      metadata: {
        riskLevel,
        action,
      },
    });
  }

  return { action, chatStatus: chat.status };
}
