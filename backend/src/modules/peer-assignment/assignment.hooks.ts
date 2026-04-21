import { chatEvents } from "../chat/chat.events";
import { availabilityService } from "../peer-availability/availability.service";
import { ChatAssignmentModel } from "./assignment.model";
import { peerAssignmentService } from "./assignment.service";

type ChatStartPayload = {
  chatId: string;
  type: "ai" | "peer" | "counselor";
};

type ChatEndPayload = {
  chatId: string;
};

async function handleChatEnd(payload: ChatEndPayload) {
  const assignments = await ChatAssignmentModel.find({
    chatId: payload.chatId,
    status: "accepted",
  }).exec();

  if (assignments.length === 0) {
    return;
  }

  for (const assignment of assignments) {
    await availabilityService.recordChatEnded(assignment.peerId.toString());
  }
}

export function registerPeerAssignmentHooks(): void {
  chatEvents.on("chat:start", (payload: ChatStartPayload) => {
    if (payload.type === "peer") {
      void peerAssignmentService.offerChat(payload.chatId);
    }
  });

  chatEvents.on("chat:ended", (payload: ChatEndPayload) => {
    void handleChatEnd(payload);
  });

  chatEvents.on("chat:blocked", (payload: ChatEndPayload) => {
    void handleChatEnd(payload);
  });
}
