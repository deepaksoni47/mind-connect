import { startSession, Types } from "mongoose";
import { EscalationLogModel } from "../peer-escalation/escalation.model";
import { ChatSessionModel } from "../chat/chat.model";
import { recordAuditEvent } from "../../shared/observability";
import { escalationEvents } from "./escalation.events";

export type PendingEscalationCase = {
  chatId: string;
  riskLevel: number;
  escalatedAt: string;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export const counselorEscalationService = {
  async listPending(): Promise<PendingEscalationCase[]> {
    const escalations = await EscalationLogModel.find({ handledBy: null })
      .select({ chatId: 1, riskLevel: 1, escalatedAt: 1 })
      .sort({ escalatedAt: -1 })
      .lean()
      .exec();

    if (escalations.length === 0) {
      return [];
    }

    const chatIds = escalations.map((item) => item.chatId);
    const chats = await ChatSessionModel.find({ _id: { $in: chatIds } })
      .select({ _id: 1, status: 1 })
      .lean()
      .exec();

    const allowed = new Set(
      chats
        .filter((chat) => chat.status !== "ended" && chat.status !== "blocked")
        .map((chat) => chat._id.toString()),
    );

    return escalations
      .filter((item) => allowed.has(item.chatId.toString()))
      .map((item) => ({
        chatId: item.chatId.toString(),
        riskLevel: item.riskLevel,
        escalatedAt: new Date(item.escalatedAt).toISOString(),
      }));
  },

  async acceptEscalation(
    counselorId: string,
    chatId: string,
  ): Promise<PendingEscalationCase> {
    if (!Types.ObjectId.isValid(chatId)) {
      throw createServiceError("Escalation not found", 404);
    }

    const session = await startSession();
    const now = new Date();
    let accepted: PendingEscalationCase | null = null;

    try {
      await session.withTransaction(async () => {
        // Atomic claim: only one counselor can accept an unhandled escalation.
        const escalation = await EscalationLogModel.findOneAndUpdate(
          { chatId: new Types.ObjectId(chatId), handledBy: null },
          {
            $set: {
              handledBy: new Types.ObjectId(counselorId),
              handledAt: now,
            },
          },
          { new: true, session },
        ).exec();

        if (!escalation) {
          const existing = await EscalationLogModel.findOne({
            chatId: new Types.ObjectId(chatId),
          })
            .session(session)
            .exec();
          if (existing?.handledBy) {
            throw createServiceError("Escalation already assigned", 409);
          }
          throw createServiceError("Escalation not found", 404);
        }

        const chat = await ChatSessionModel.findById(chatId)
          .session(session)
          .exec();
        if (!chat) {
          throw createServiceError("Chat not found", 404);
        }

        if (chat.status === "ended" || chat.status === "blocked") {
          throw createServiceError("Chat not active", 409);
        }

        // Transfer ownership to counselor and remove peer participants.
        chat.counselorId = new Types.ObjectId(counselorId);
        chat.type = "counselor";
        chat.status = "active";
        chat.peerLocked = true;
        const filteredParticipants = chat.participants.filter(
          (participant) => participant.role !== "peer",
        );
        chat.set("participants", filteredParticipants);

        const hasCounselor = chat.participants.some(
          (participant) =>
            participant.id === counselorId && participant.role === "counselor",
        );

        if (!hasCounselor) {
          chat.participants.push({ id: counselorId, role: "counselor" });
        }

        await chat.save({ session });

        accepted = {
          chatId: chat._id.toString(),
          riskLevel: escalation.riskLevel,
          escalatedAt: escalation.escalatedAt.toISOString(),
        };
      });
    } finally {
      session.endSession();
    }

    if (!accepted) {
      throw createServiceError("Escalation not found", 404);
    }

    const acceptedCase: PendingEscalationCase = accepted;

    escalationEvents.emit("escalation:assigned", {
      chatId: acceptedCase.chatId,
      counselorId,
      riskLevel: acceptedCase.riskLevel,
    });

    escalationEvents.emit("escalation:accepted", {
      chatId: acceptedCase.chatId,
      message: "A professional counselor has joined to support you.",
    });

    await recordAuditEvent({
      eventType: "counselor_escalation_accepted",
      entityType: "chat",
      entityId: acceptedCase.chatId,
      performedBy: counselorId,
      metadata: { riskLevel: acceptedCase.riskLevel },
    });

    return acceptedCase;
  },
};
