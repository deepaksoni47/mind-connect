import { EventEmitter } from "events";
import type { MessageSenderType } from "./message.model";

export type MessageCreatedPayload = {
  chatId: string;
  messageId: string;
  senderType: MessageSenderType;
  content: string;
  flagged: boolean;
  createdAt: string;
};

export type ChatStatusPayload = {
  chatId: string;
  status: "ended" | "blocked";
  endedAt: string;
  reason?: string;
};

export type ChatStatusChangePayload = {
  chatId: string;
  nextStatus: "ended" | "blocked";
  reason?: string;
};

export type ChatRiskEscalationPayload = {
  chatId: string;
  riskLevel: number;
};

// Hook point for the safety engine and real-time broadcasters.
export const chatEvents = new EventEmitter();
