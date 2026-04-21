import { ChatSessionModel } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { chatEvents } from "../chat/chat.events";
import { ChatAssignmentModel } from "../peer-assignment/assignment.model";
import { sessionEndService } from "../peer-session/sessionEnd.service";

export type PeerChatMessage = {
  id: string;
  senderType: "user" | "peer" | "anonymous" | "system";
  content: string;
  createdAt: string;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

async function ensurePeerAssignment(peerId: string, chatId: string) {
  const assignment = await ChatAssignmentModel.findOne({
    chatId,
    peerId,
    status: "accepted",
  }).exec();

  if (!assignment) {
    throw createServiceError("Access denied", 403);
  }
}

export const peerChatService = {
  async joinChat(peerId: string, chatId: string) {
    await ensurePeerAssignment(peerId, chatId);

    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (chat.type !== "peer") {
      throw createServiceError("Chat is not peer type", 403);
    }

    if (chat.status !== "active") {
      throw createServiceError("Chat is not active", 409);
    }

    return chat;
  },

  async sendMessage(peerId: string, chatId: string, content: string) {
    const trimmed = content?.trim?.() ?? "";
    if (trimmed.length === 0) {
      throw createServiceError("Message content is required", 400);
    }

    if (trimmed.length > 4000) {
      throw createServiceError("Message content is too long", 400);
    }

    const chat = await this.joinChat(peerId, chatId);

    if (chat.peerLocked) {
      throw createServiceError("Chat is locked", 423);
    }

    const message = await MessageModel.create({
      chatId,
      senderType: "peer",
      content: trimmed,
    });

    const payload: PeerChatMessage = {
      id: message._id.toString(),
      senderType: "peer",
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    };

    // Emit for real-time consumers and safety hooks.
    chatEvents.emit("message:new", {
      chatId,
      messageId: payload.id,
      senderType: "peer",
      content: payload.content,
      flagged: message.flagged ?? false,
      createdAt: payload.createdAt,
    });

    return payload;
  },

  async listMessages(peerId: string, chatId: string, limit: number) {
    await this.joinChat(peerId, chatId);

    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const messages = await MessageModel.find({ chatId })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();

    return messages.reverse().map((message) => ({
      id: message._id.toString(),
      senderType: message.senderType as PeerChatMessage["senderType"],
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    }));
  },

  async endChat(peerId: string, chatId: string) {
    return sessionEndService.endSession(peerId, chatId);
  },
};
