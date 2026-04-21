import { RiskLevel } from "../types";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  riskLevel?: RiskLevel;
}

export interface ChatSession {
  sessionId: string;
  userId: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const sessions = new Map<string, ChatSession>();

export const ChatSessionModel = {
  create(sessionId: string, userId: string): ChatSession {
    const now = new Date().toISOString();
    const session: ChatSession = {
      sessionId,
      userId,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    sessions.set(sessionId, session);
    return session;
  },

  findById(sessionId: string): ChatSession | undefined {
    return sessions.get(sessionId);
  },

  addMessage(sessionId: string, msg: ChatMessage): void {
    const session = sessions.get(sessionId);
    if (session) {
      session.messages.push(msg);
      session.updatedAt = new Date().toISOString();
    }
  },
};
