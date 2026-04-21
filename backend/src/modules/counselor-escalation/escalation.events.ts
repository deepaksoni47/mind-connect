import { EventEmitter } from "events";

export type EscalationAssignedEvent = {
  chatId: string;
  counselorId: string;
  riskLevel: number;
};

export type EscalationAcceptedEvent = {
  chatId: string;
  message: string;
};

export const escalationEvents = new EventEmitter();
