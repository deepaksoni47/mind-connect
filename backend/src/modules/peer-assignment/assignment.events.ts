import { EventEmitter } from "events";

export type OfferCreatedPayload = {
  chatId: string;
  peerId: string;
  expiresIn: number;
};

export type OfferAcceptedPayload = {
  chatId: string;
  peerId: string;
};

export const assignmentEvents = new EventEmitter();
