import { chatEvents } from "../chat/chat.events";
import { ChatSessionModel } from "../chat/chat.model";
import { evaluateMessageRisk } from "./moderator.engine";

type ChatStartPayload = {
  chatId: string;
  createdAt: string;
};

type MessageCreatedPayload = {
  chatId: string;
  messageId: string;
  senderType: string;
  content: string;
};

type StatusChangePayload = {
  chatId: string;
  nextStatus: "ended" | "blocked";
  reason?: string;
};

async function handleChatStart(payload: ChatStartPayload) {
  await ChatSessionModel.updateOne(
    { _id: payload.chatId },
    { $set: { lastEvaluatedAt: new Date(payload.createdAt) } },
  ).exec();
}

async function handleMessageCreated(payload: MessageCreatedPayload) {
  await evaluateMessageRisk({
    chatId: payload.chatId,
    messageId: payload.messageId,
    content: payload.content,
    senderType: payload.senderType,
  });
}

async function handleStatusChange(_payload: StatusChangePayload) {
  // Reserved for future safety audits before status transitions.
}

export function registerModeratorHooks(): void {
  chatEvents.prependListener("chat:start", (payload: ChatStartPayload) => {
    void handleChatStart(payload);
  });

  chatEvents.prependListener(
    "message:new",
    (payload: MessageCreatedPayload) => {
      void handleMessageCreated(payload);
    },
  );

  chatEvents.prependListener(
    "chat:status:before",
    (payload: StatusChangePayload) => {
      void handleStatusChange(payload);
    },
  );
}
