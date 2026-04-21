import { chatEvents } from "../chat/chat.events";
import { toolService } from "./tool.service";

type RiskEscalationPayload = {
  chatId: string;
  riskLevel: number;
};

async function handleRiskEscalation(payload: RiskEscalationPayload) {
  if (payload.riskLevel >= 2) {
    await toolService.suggestToolsForChat(payload.chatId);
  }
}

export function registerToolHooks(): void {
  chatEvents.on("chat:risk:escalated", (payload: RiskEscalationPayload) => {
    void handleRiskEscalation(payload);
  });
}
