import { EventEmitter } from "events";

export type SessionEndedEvent = {
  sessionId: string;
  counselorId: string;
};

export const sessionEndEvents = new EventEmitter();
