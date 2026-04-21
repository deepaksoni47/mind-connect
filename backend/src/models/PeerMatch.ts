import { PeerMatchStatus } from "../types";

export interface PeerMatch {
  matchId: string;
  userId: string;
  peerId: string;
  roomId: string;
  status: PeerMatchStatus;
  topic?: string;
  language?: string;
  createdAt: string;
}

const matches = new Map<string, PeerMatch>();
const waitingQueue: string[] = []; // userIds waiting for a match

export const PeerMatchModel = {
  create(match: PeerMatch): PeerMatch {
    matches.set(match.matchId, match);
    return match;
  },

  findById(matchId: string): PeerMatch | undefined {
    return matches.get(matchId);
  },

  enqueue(userId: string): void {
    if (!waitingQueue.includes(userId)) {
      waitingQueue.push(userId);
    }
  },

  dequeue(): string | undefined {
    return waitingQueue.shift();
  },

  queueLength(): number {
    return waitingQueue.length;
  },
};
