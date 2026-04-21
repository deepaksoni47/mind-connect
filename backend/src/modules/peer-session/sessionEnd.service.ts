import { ChatSessionModel } from "../chat/chat.model";
import { chatEvents } from "../chat/chat.events";
import { ChatAssignmentModel } from "../peer-assignment/assignment.model";
import { PeerSessionNoteModel } from "./peerNotes.model";

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

async function ensurePeerAssigned(peerId: string, chatId: string) {
  const assignment = await ChatAssignmentModel.findOne({
    chatId,
    peerId,
    status: "accepted",
  }).exec();

  if (!assignment) {
    throw createServiceError("Access denied", 403);
  }
}

async function ensurePeerAssociated(peerId: string, chatId: string) {
  const assignment = await ChatAssignmentModel.findOne({
    chatId,
    peerId,
    status: { $in: ["accepted", "expired"] },
  }).exec();

  if (!assignment) {
    throw createServiceError("Access denied", 403);
  }
}

export const sessionEndService = {
  async endSession(peerId: string, chatId: string) {
    await ensurePeerAssigned(peerId, chatId);

    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (chat.status !== "active") {
      return chat;
    }

    chatEvents.emit("chat:status:before", {
      chatId: chat._id.toString(),
      nextStatus: "ended",
    });

    chat.status = "ended";
    chat.endedAt = new Date();
    await chat.save();

    chatEvents.emit("chat:ended", {
      chatId: chat._id.toString(),
      status: "ended",
      endedAt: chat.endedAt.toISOString(),
    });

    return chat;
  },

  async saveNotes(peerId: string, chatId: string, notes: string) {
    const trimmed = notes.trim();
    if (trimmed.length === 0) {
      throw createServiceError("Notes are required", 400);
    }

    if (trimmed.length > 4000) {
      throw createServiceError("Notes are too long", 400);
    }

    await ensurePeerAssociated(peerId, chatId);

    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (chat.status === "active") {
      throw createServiceError("Chat must be ended", 409);
    }

    const existing = await PeerSessionNoteModel.findOne({
      chatId: chat._id,
      peerId,
    }).exec();

    if (existing) {
      throw createServiceError("Notes already saved", 409);
    }

    await PeerSessionNoteModel.create({
      chatId: chat._id,
      peerId,
      notes: trimmed,
    });

    return { saved: true };
  },
};
