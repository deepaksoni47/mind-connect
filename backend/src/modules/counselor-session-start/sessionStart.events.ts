import { EventEmitter } from "events";

export type UpcomingSessionEvent = {
  sessionId: string;
  counselorId: string;
  scheduledAt: string;
};

export type SessionStartedEvent = {
  sessionId: string;
  counselorId: string;
  startedAt: string;
};

export const sessionEvents = new EventEmitter();
