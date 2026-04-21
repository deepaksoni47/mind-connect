import { ChatSessionModel } from "../chat/chat.model";
import { PeerProfileModel } from "../peer-auth/peerProfile.model";

export type PeerDashboardSummary = {
  peerId: string;
  currentChats: number;
  maxConcurrentChats: number;
  canReceiveMoreChats: boolean;
};

export type ActiveChatSummary = {
  chatId: string;
  startedAt: string;
  type: "peer" | "ai" | "counselor";
};

const TRAINING_RESOURCES = [
  {
    id: "empathy-basics",
    title: "Empathetic Listening Basics",
    url: "https://example.com/training/empathy",
  },
  {
    id: "risk-awareness",
    title: "Risk Awareness & De-escalation",
    url: "https://example.com/training/risk-awareness",
  },
];

export const peerDashboardService = {
  async getSummary(peerId: string): Promise<PeerDashboardSummary> {
    const profile = await PeerProfileModel.findOne({ userId: peerId }).exec();

    const currentChats = await ChatSessionModel.countDocuments({
      status: "active",
      participants: { $elemMatch: { id: peerId, role: "peer" } },
    }).exec();

    const maxConcurrentChats = profile?.maxConcurrentChats ?? 0;
    const canReceiveMoreChats = currentChats < maxConcurrentChats;

    return {
      peerId,
      currentChats,
      maxConcurrentChats,
      canReceiveMoreChats,
    };
  },

  async getActiveChats(peerId: string): Promise<ActiveChatSummary[]> {
    const sessions = await ChatSessionModel.find({
      status: "active",
      participants: { $elemMatch: { id: peerId, role: "peer" } },
    })
      .select({ _id: 1, createdAt: 1, type: 1 })
      .lean()
      .exec();

    return sessions.map((session) => ({
      chatId: session._id.toString(),
      startedAt: new Date(session.createdAt).toISOString(),
      type: session.type,
    }));
  },

  async getTrainingResources() {
    return TRAINING_RESOURCES;
  },
};
