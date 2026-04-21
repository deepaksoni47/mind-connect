import { ChatSessionModel } from "../chat/chat.model";
import { assignmentService } from "../support/assignment.service";
import { recordAuditEvent } from "../../shared/observability";
import { EscalationLogModel } from "./escalation.model";
import { chatEvents } from "../chat/chat.events";
import { ChatAssignmentModel } from "../peer-assignment/assignment.model";
import { availabilityService } from "../peer-availability/availability.service";

export type RiskAlert = {
  chatId: string;
  level: number;
  message: string;
};

export type EscalationOutcome = {
  escalated: boolean;
  locked: boolean;
};

const RISK_MESSAGES: Record<number, string> = {
  2: "This conversation may require higher-level support.",
  3: "We are connecting you with additional support.",
  4: "We are connecting you with immediate professional support.",
};

function getRiskMessage(level: number): string {
  if (level >= 4) return RISK_MESSAGES[4];
  if (level >= 3) return RISK_MESSAGES[3];
  if (level >= 2) return RISK_MESSAGES[2];
  return "";
}

export const escalationService = {
  async handleRiskUpdate(
    chatId: string,
    riskLevel: number,
  ): Promise<EscalationOutcome> {
    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw new Error("Chat not found");
    }

    if (riskLevel >= 2) {
      const message = getRiskMessage(riskLevel);
      chatEvents.emit("chat:risk:alert", {
        chatId,
        level: riskLevel,
        message,
      } satisfies RiskAlert);
    }

    if (riskLevel < 3) {
      return { escalated: false, locked: false };
    }

    if (chat.escalationStatus === "completed") {
      return { escalated: true, locked: chat.peerLocked ?? false };
    }

    if (chat.escalationStatus === "in_progress") {
      return { escalated: true, locked: true };
    }

    chat.escalationStatus = "in_progress";
    chat.peerLocked = true;
    await chat.save();

    chatEvents.emit("chat:locked", {
      chatId,
      reason: "Escalation in progress",
    });

    const existing = await EscalationLogModel.findOne({
      chatId: chat._id,
    }).exec();
    if (!existing) {
      await EscalationLogModel.create({
        chatId: chat._id,
        riskLevel,
        escalatedAt: new Date(),
        triggeredBy: "system",
      });
    }

    await recordAuditEvent({
      eventType: "peer_risk_escalation",
      entityType: "chat",
      entityId: chat._id.toString(),
      metadata: { riskLevel },
    });

    await ChatAssignmentModel.updateMany(
      { chatId: chat._id, status: "accepted" },
      { $set: { status: "expired", respondedAt: new Date() } },
    ).exec();

    const assignments = await ChatAssignmentModel.find({
      chatId: chat._id,
      status: "expired",
    }).exec();

    for (const assignment of assignments) {
      await availabilityService.recordChatEnded(assignment.peerId.toString());
    }

    await assignmentService.assignCounselor(chat._id.toString());

    chat.escalationStatus = "completed";
    await chat.save();

    chatEvents.emit("chat:escalation", {
      chatId: chat._id.toString(),
      message: "We are connecting you with a professional counselor.",
    });

    return { escalated: true, locked: true };
  },
};
