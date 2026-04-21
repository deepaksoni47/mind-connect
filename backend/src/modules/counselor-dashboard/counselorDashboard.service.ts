import { ChatSessionModel } from "../chat/chat.model";
import { EscalationLogModel } from "../peer-escalation/escalation.model";
import { CounselorAvailabilityModel } from "../counselor-availability/availability.model";

export type CounselorDashboardSummary = {
  upcomingSessions: number;
  pendingEscalations: number;
};

export type UpcomingSessionSummary = {
  sessionId: string;
  scheduledAt: string;
  status: "scheduled";
};

export type EscalatedCaseSummary = {
  chatId: string;
  riskLevel: number;
  escalatedAt: string;
};

export const counselorDashboardService = {
  async getSummary(counselorId: string): Promise<CounselorDashboardSummary> {
    const now = new Date();

    const upcomingSessions = await ChatSessionModel.countDocuments({
      type: "counselor",
      counselorId,
      status: "scheduled",
      scheduledAt: { $gte: now },
    }).exec();

    const pendingEscalations = await EscalationLogModel.countDocuments({
      handledBy: null,
    }).exec();

    return { upcomingSessions, pendingEscalations };
  },

  async getUpcomingSessions(
    counselorId: string,
  ): Promise<UpcomingSessionSummary[]> {
    const now = new Date();

    const sessions = await ChatSessionModel.find({
      type: "counselor",
      counselorId,
      status: "scheduled",
      scheduledAt: { $gte: now },
    })
      .select({ _id: 1, scheduledAt: 1, status: 1 })
      .sort({ scheduledAt: 1 })
      .lean()
      .exec();

    return sessions
      .filter((session) => session.scheduledAt)
      .map((session) => ({
        sessionId: session._id.toString(),
        scheduledAt: new Date(session.scheduledAt as Date).toISOString(),
        status: "scheduled",
      }));
  },

  async getPendingEscalations(): Promise<EscalatedCaseSummary[]> {
    const escalations = await EscalationLogModel.find({
      handledBy: null,
    })
      .select({ chatId: 1, riskLevel: 1, escalatedAt: 1 })
      .sort({ escalatedAt: -1 })
      .lean()
      .exec();

    if (escalations.length === 0) {
      return [];
    }

    const chatIds = escalations.map((item) => item.chatId);
    const chats = await ChatSessionModel.find({ _id: { $in: chatIds } })
      .select({ _id: 1 })
      .lean()
      .exec();

    const allowed = new Set(chats.map((chat) => chat._id.toString()));

    return escalations
      .filter((item) => allowed.has(item.chatId.toString()))
      .map((item) => ({
        chatId: item.chatId.toString(),
        riskLevel: item.riskLevel,
        escalatedAt: new Date(item.escalatedAt).toISOString(),
      }));
  },

  async getAvailabilityStatus(counselorId: string): Promise<boolean> {
    const availability = await CounselorAvailabilityModel.findOne({
      counselorId,
    })
      .select({ _id: 1 })
      .lean()
      .exec();

    return Boolean(availability);
  },
};
