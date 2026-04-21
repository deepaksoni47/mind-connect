import { v4 as uuidv4 } from "uuid";
import { PeerMatchModel } from "../models";
import {
  PeerMatchRequest,
  PeerMatchResponse,
  PeerMessageRequest,
  PeerMessageResponse,
} from "../types";

export const peerMatchService = {
  requestMatch(userId: string, payload: PeerMatchRequest): PeerMatchResponse {
    // Try to find someone already waiting
    const peerId = PeerMatchModel.dequeue();

    if (peerId && peerId !== userId) {
      const matchId = uuidv4();
      const roomId = uuidv4();
      const match = PeerMatchModel.create({
        matchId,
        userId,
        peerId,
        roomId,
        status: "matched",
        topic: payload.topic,
        language: payload.language,
        createdAt: new Date().toISOString(),
      });
      return {
        matchId: match.matchId,
        peerId: match.peerId,
        roomId: match.roomId,
        status: "matched",
      };
    }

    // No peer available — add caller to queue
    PeerMatchModel.enqueue(userId);
    return {
      matchId: uuidv4(),
      peerId: "",
      roomId: "",
      status: "queued",
    };
  },

  sendMessage(payload: PeerMessageRequest): PeerMessageResponse {
    // In production: persist + push via WebSocket
    return {
      messageId: uuidv4(),
      timestamp: new Date().toISOString(),
    };
  },
};
