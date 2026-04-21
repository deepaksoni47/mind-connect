import { chatEvents } from "../chat/chat.events";
import { assignmentService } from "./assignment.service";
import { crisisProtocol } from "../moderator/crisis.protocol";

type ChatStartPayload = {
  chatId: string;
  type: "ai" | "peer" | "counselor";
};

type ChatEndedPayload = {
  chatId: string;
};

type RiskEscalationPayload = {
  chatId: string;
  riskLevel: number;
};

async function handleChatStart(payload: ChatStartPayload) {
  if (payload.type === "counselor") {
    await assignmentService.assignCounselor(payload.chatId);
  }
}

async function handleChatEnd(payload: ChatEndedPayload) {
  await assignmentService.releaseAssignments(payload.chatId);
}

async function handleRiskEscalation(payload: RiskEscalationPayload) {
  if (payload.riskLevel < 3) {
    return;
  }

  const assignment = await assignmentService.assignCounselor(payload.chatId);
  if (assignment) {
    await assignmentService.notifyEscalation(
      payload.chatId,
      crisisProtocol.counselorSuggestion,
    );
  }
}

export function registerSupportHooks(): void {
  chatEvents.on("chat:start", (payload: ChatStartPayload) => {
    void handleChatStart(payload);
  });

  chatEvents.on("chat:ended", (payload: ChatEndedPayload) => {
    void handleChatEnd(payload);
  });

  chatEvents.on("chat:blocked", (payload: ChatEndedPayload) => {
    void handleChatEnd(payload);
  });

  chatEvents.on("chat:risk:escalated", (payload: RiskEscalationPayload) => {
    void handleRiskEscalation(payload);
  });
}
