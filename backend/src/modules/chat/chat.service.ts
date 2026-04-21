import {
  ChatSessionModel,
  type ChatType,
  type ParticipantRole,
} from "./chat.model";
import { MessageModel, type MessageSenderType } from "./message.model";
import { type ResolvedSession } from "../identity/identity.service";
import {
  chatEvents,
  type MessageCreatedPayload,
  type ChatStatusPayload,
  type ChatStatusChangePayload,
} from "./chat.events";
import { generateAiResponse } from "../ai/ai.gateway";

export type ActorRole = ParticipantRole | "admin";

export type ChatActor = {
  id: string;
  role: ActorRole;
};

export { chatEvents };

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export type PopulatedParticipant = {
  id: string;
  role: ParticipantRole;
  displayName: string;
};

export async function populateParticipants(
  participants: { id: string; role: ParticipantRole }[],
  isPublic = false,
): Promise<PopulatedParticipant[]> {
  const userIds = participants
    .filter((p) => ["user", "peer", "counselor"].includes(p.role))
    .map((p) => p.id);

  const users = await ChatSessionModel.db
    .model("User")
    .find({ _id: { $in: userIds } })
    .lean()
    .exec();

  const userMap = new Map(users.map((u: any) => [u._id.toString(), u]));

  return participants.map((p) => {
    const user = userMap.get(p.id);
    let displayName = "Anonymous";

    if (p.role === "ai") {
      displayName = "AI Assistant";
    } else if (p.role === "anonymous") {
      displayName = "Guest";
    } else if (user) {
      if (p.role === "user") {
        // Seeker: use anonymousId in private, username in public
        displayName = isPublic
          ? user.username || user.name || "Anonymous"
          : user.anonymousId || "Anonymous Seeker";
      } else {
        // Peer/Counselor: always public
        displayName = user.username || user.name || "Support";
      }
    }

    return {
      id: p.id,
      role: p.role,
      displayName,
    };
  });
}

export function actorFromSession(session: ResolvedSession): ChatActor {
  if (session.role === "anonymous") {
    return { id: session.sessionId, role: "anonymous" };
  }

  if (session.role === "admin") {
    throw createServiceError("Admins cannot participate in chats", 403);
  }

  if (!session.userId) {
    throw createServiceError("User session missing userId", 401);
  }

  return { id: session.userId, role: session.role as ActorRole };
}

function isParticipant(
  chat: { participants: { id: string; role: ParticipantRole }[] },
  actor: ChatActor,
): boolean {
  return chat.participants.some(
    (participant) =>
      participant.id === actor.id && participant.role === actor.role,
  );
}

export const chatService = {
  async createChat(type: ChatType, actor: ChatActor) {
    const participants = [
      {
        id: actor.id,
        role: actor.role as ParticipantRole,
      },
    ];

    if (type === "ai") {
      participants.push({ id: "ai", role: "ai" });
    }

    const chat = await ChatSessionModel.create({
      type,
      participants,
      createdBy: actor,
      status: "active",
      riskLevel: 0,
    });

    chatEvents.emit("chat:start", {
      chatId: chat._id.toString(),
      type: chat.type,
      participants: chat.participants,
      createdAt: chat.createdAt?.toISOString?.() ?? new Date().toISOString(),
    });

    return chat;
  },

  async getChat(chatId: string, actor: ChatActor) {
    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (!isParticipant(chat, actor)) {
      throw createServiceError("Access denied", 403);
    }

    return chat;
  },

  async listMessages(
    chatId: string,
    actor: ChatActor,
    limit: number,
    cursor?: Date,
  ) {
    const chat = await this.getChat(chatId, actor);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const query: Record<string, unknown> = { chatId: chat._id };
    if (cursor) {
      query.createdAt = { $lt: cursor };
    }

    const messages = await MessageModel.find(query)
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();

    return messages.reverse();
  },

  async listUserUpcomingSessions(actor: ChatActor) {
    const sessions = await ChatSessionModel.find({
      type: "counselor",
      status: { $in: ["scheduled", "active"] },
      "participants.id": actor.id,
    })
      .select({ _id: 1, scheduledAt: 1, status: 1, counselorId: 1, type: 1 })
      .sort({ scheduledAt: 1 })
      .lean()
      .exec();

    return sessions;
  },

  async sendMessage(chatId: string, actor: ChatActor, content: string) {
    const trimmed = content?.trim?.() ?? "";
    if (trimmed.length === 0) {
      throw createServiceError("Message content is required", 400);
    }

    if (trimmed.length > 4000) {
      throw createServiceError("Message content is too long", 400);
    }

    const chat = await this.getChat(chatId, actor);

    if (chat.isFrozen && actor.role !== "counselor" && actor.role !== "ai") {
      throw createServiceError("Chat is temporarily paused", 409);
    }

    if (chat.status !== "active") {
      throw createServiceError("Chat is not active", 409);
    }

    // Append-only message creation; no edits or hard deletes.
    const message = await MessageModel.create({
      chatId: chat._id,
      senderType: actor.role as ParticipantRole,
      content: trimmed,
    });

    const payload: MessageCreatedPayload = {
      chatId: chat._id.toString(),
      messageId: message._id.toString(),
      senderType: message.senderType as MessageSenderType,
      content: message.content,
      flagged: message.flagged ?? false,
      createdAt: message.createdAt.toISOString(),
    };

    chatEvents.emit("message:new", payload);

    if (chat.type === "ai" && actor.role !== "ai") {
      const aiResult = await generateAiResponse(
        chat._id.toString(),
        message._id.toString(),
        trimmed,
        actor.role,
      );

      if (!aiResult.blocked) {
        const aiMessage = await MessageModel.create({
          chatId: chat._id,
          senderType: "ai",
          content: aiResult.response,
        });

        chatEvents.emit("message:new", {
          chatId: chat._id.toString(),
          messageId: aiMessage._id.toString(),
          senderType: "ai",
          content: aiMessage.content,
          flagged: aiMessage.flagged ?? false,
          createdAt: aiMessage.createdAt.toISOString(),
        } satisfies MessageCreatedPayload);
      }
    }

    return payload;
  },

  async endChat(chatId: string, actor: ChatActor) {
    const chat =
      actor.role === "ai"
        ? await ChatSessionModel.findById(chatId).exec()
        : await this.getChat(chatId, actor);

    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    const createdBy = chat.createdBy as ChatActor;
    const isCreator =
      createdBy.id === actor.id && createdBy.role === actor.role;
    const isSystem = actor.role === "ai";

    if (!isCreator && !isSystem) {
      throw createServiceError("Only the creator can end this chat", 403);
    }

    if (chat.status !== "active") {
      return chat;
    }

    chatEvents.emit("chat:status:before", {
      chatId: chat._id.toString(),
      nextStatus: "ended",
    } satisfies ChatStatusChangePayload);

    chat.status = "ended";
    chat.endedAt = new Date();
    await chat.save();

    chatEvents.emit("chat:ended", {
      chatId: chat._id.toString(),
      status: "ended",
      endedAt: chat.endedAt.toISOString(),
    } satisfies ChatStatusPayload);

    return chat;
  },

  async blockChat(chatId: string, reason = "blocked") {
    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (chat.status === "blocked") {
      return chat;
    }

    chatEvents.emit("chat:status:before", {
      chatId: chat._id.toString(),
      nextStatus: "blocked",
      reason,
    } satisfies ChatStatusChangePayload);

    chat.status = "blocked";
    chat.endedAt = new Date();
    await chat.save();

    chatEvents.emit("chat:blocked", {
      chatId: chat._id.toString(),
      status: "blocked",
      endedAt: chat.endedAt.toISOString(),
      reason,
    });

    return chat;
  },
};
