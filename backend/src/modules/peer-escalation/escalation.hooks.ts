import { chatEvents } from "../chat/chat.events";
import { escalationService } from "./escalation.service";

type RiskEscalationPayload = {
  chatId: string;
  riskLevel: number;
};

export function registerEscalationHooks(): void {
  chatEvents.on("chat:risk:escalated", (payload: RiskEscalationPayload) => {
    void escalationService.handleRiskUpdate(payload.chatId, payload.riskLevel);
  });
}
