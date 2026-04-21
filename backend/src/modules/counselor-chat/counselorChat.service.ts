import { ChatSessionModel, type ChatSessionDocument } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { chatEvents, type MessageCreatedPayload } from "../chat/chat.events";
import { recordAuditEvent } from "../../shared/observability";

export type CounselorMessage = {
  messageId: string;
  senderType: "anonymous" | "counselor" | "system";
  content: string;
  createdAt: string;
  flagged: boolean;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function ensureActiveCounselorSession(
  session: ChatSessionDocument | null,
  counselorId: string,
): ChatSessionDocument {
  if (!session) {
    throw createServiceError("Session not found", 404);
  }

  if (session.type !== "counselor") {
    throw createServiceError("Access denied", 403);
  }

  if (!session.counselorId || session.counselorId.toString() !== counselorId) {
    throw createServiceError("Access denied", 403);
  }

  // Professional boundary: messages are allowed only during active sessions.
  if (session.status !== "active") {
    throw createServiceError("Session is not active", 409);
  }

  return session;
}

function ensureCounselorAccess(
  session: ChatSessionDocument | null,
  counselorId: string,
): ChatSessionDocument {
  if (!session) {
    throw createServiceError("Session not found", 404);
  }

  if (session.type !== "counselor") {
    throw createServiceError("Access denied", 403);
  }

  if (!session.counselorId || session.counselorId.toString() !== counselorId) {
    throw createServiceError("Access denied", 403);
  }

  return session;
}

export const counselorChatService = {
  async joinSession(counselorId: string, sessionId: string) {
    const session = ensureActiveCounselorSession(
      await ChatSessionModel.findById(sessionId).exec(),
      counselorId,
    );

    const alreadyParticipant = session.participants.some(
      (participant) =>
        participant.id === counselorId && participant.role === "counselor",
    );

    if (!alreadyParticipant) {
      session.participants.push({ id: counselorId, role: "counselor" });
      await session.save();
    }

    return session;
  },

  async sendMessage(
    counselorId: string,
    sessionId: string,
    content: string,
    senderType: "counselor" | "system" = "counselor",
  ): Promise<CounselorMessage> {
    const trimmed = content?.trim?.() ?? "";
    if (trimmed.length === 0) {
      throw createServiceError("Message content is required", 400);
    }

    if (trimmed.length > 4000) {
      throw createServiceError("Message content is too long", 400);
    }

    const session = ensureActiveCounselorSession(
      await ChatSessionModel.findById(sessionId).exec(),
      counselorId,
    );

    const message = await MessageModel.create({
      chatId: session._id,
      senderType,
      content: trimmed,
    });

    const payload: MessageCreatedPayload = {
      chatId: session._id.toString(),
      messageId: message._id.toString(),
      senderType: message.senderType,
      content: message.content,
      flagged: message.flagged ?? false,
      createdAt: message.createdAt.toISOString(),
    };

    chatEvents.emit("message:new", payload);

    await recordAuditEvent({
      eventType: "counselor_message_sent",
      entityType: "chat",
      entityId: session._id.toString(),
      performedBy: counselorId,
      metadata: { senderType },
    });

    return {
      messageId: message._id.toString(),
      senderType: message.senderType as CounselorMessage["senderType"],
      content: message.content,
      flagged: message.flagged ?? false,
      createdAt: message.createdAt.toISOString(),
    };
  },

  async listMessages(
    counselorId: string,
    sessionId: string,
    limit = 50,
    cursor?: Date,
  ): Promise<CounselorMessage[]> {
    const session = ensureCounselorAccess(
      await ChatSessionModel.findById(sessionId).exec(),
      counselorId,
    );

    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const query: Record<string, unknown> = { chatId: session._id };
    if (cursor) {
      query.createdAt = { $lt: cursor };
    }

    const messages = await MessageModel.find(query)
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();

    return messages.reverse().map((message) => ({
      messageId: message._id.toString(),
      senderType: message.senderType as CounselorMessage["senderType"],
      content: message.content,
      flagged: message.flagged ?? false,
      createdAt: message.createdAt.toISOString(),
    }));
  },
};
