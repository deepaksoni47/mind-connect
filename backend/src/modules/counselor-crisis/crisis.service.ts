import { Types } from "mongoose";
import { ChatSessionModel, type ChatSessionDocument } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { chatEvents, type MessageCreatedPayload } from "../chat/chat.events";
import { recordAuditEvent } from "../../shared/observability";
import { crisisEvents } from "./crisis.events";
import { CrisisActionLogModel } from "./crisis.model";
import { crisisMessages, type CrisisActionType } from "./crisis.config";

export type CrisisActionPayload = {
  chatId: string;
  counselorId: string;
  actionType: CrisisActionType;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function ensureCounselorChat(
  chat: ChatSessionDocument | null,
  counselorId: string,
): ChatSessionDocument {
  if (!chat) {
    throw createServiceError("Chat not found", 404);
  }

  if (chat.type !== "counselor") {
    throw createServiceError("Access denied", 403);
  }

  if (!chat.counselorId || chat.counselorId.toString() !== counselorId) {
    throw createServiceError("Access denied", 403);
  }

  if (chat.status !== "active") {
    throw createServiceError("Chat is not active", 409);
  }

  return chat;
}

async function pushSystemMessage(chatId: Types.ObjectId, content: string) {
  const message = await MessageModel.create({
    chatId,
    senderType: "system",
    content,
  });

  const payload: MessageCreatedPayload = {
    chatId: chatId.toString(),
    messageId: message._id.toString(),
    senderType: message.senderType,
    content: message.content,
    flagged: message.flagged ?? false,
    createdAt: message.createdAt.toISOString(),
  };

  chatEvents.emit("message:new", payload);

  crisisEvents.emit("crisis:message", {
    chatId: chatId.toString(),
    content,
  });
}

export const counselorCrisisService = {
  async triggerAction(payload: CrisisActionPayload): Promise<void> {
    const chat = ensureCounselorChat(
      await ChatSessionModel.findById(payload.chatId).exec(),
      payload.counselorId,
    );

    const actionType = payload.actionType;

    // Ethical constraint: only predefined actions, no free-form content.
    if (
      actionType !== "resource_push" &&
      actionType !== "safety_message" &&
      actionType !== "freeze_chat" &&
      actionType !== "alert_supervisor"
    ) {
      throw createServiceError("Invalid action", 400);
    }

    if (actionType === "resource_push" || actionType === "safety_message") {
      const content = crisisMessages[actionType];
      await pushSystemMessage(chat._id, content);
    }

    if (actionType === "freeze_chat") {
      // Safety boundary: freeze chat input without exposing identity.
      chat.isFrozen = true;
      chat.frozenAt = new Date();
      chat.frozenReason = "Safety pause";
      await chat.save();

      crisisEvents.emit("chat:freeze", {
        chatId: chat._id.toString(),
        reason: "Safety pause",
      });
    }

    if (actionType === "alert_supervisor") {
      crisisEvents.emit("crisis:alert", {
        chatId: chat._id.toString(),
        counselorId: payload.counselorId,
        actionType,
        triggeredAt: new Date().toISOString(),
      });
    }

    await CrisisActionLogModel.create({
      chatId: chat._id,
      counselorId: new Types.ObjectId(payload.counselorId),
      actionType,
      metadata: {
        frozen: chat.isFrozen ?? false,
      },
    });

    await recordAuditEvent({
      eventType: `crisis_${actionType}`,
      entityType: "chat",
      entityId: chat._id.toString(),
      performedBy: payload.counselorId,
      metadata: { actionType },
    });
  },
};
