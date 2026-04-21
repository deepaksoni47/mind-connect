import { EventEmitter } from "events";
import type { CrisisActionType } from "./crisis.config";

export type CrisisMessageEvent = {
  chatId: string;
  content: string;
};

export type CrisisFreezeEvent = {
  chatId: string;
  reason: string;
};

export type CrisisAlertEvent = {
  chatId: string;
  counselorId: string;
  actionType: CrisisActionType;
  triggeredAt: string;
};

export const crisisEvents = new EventEmitter();
