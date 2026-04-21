import { Types } from "mongoose";
import { AssignmentModel } from "./assignment.model";
import { PeerProfileModel } from "./peer.model";
import { CounselorProfileModel } from "./counselor.model";
import { ChatSessionModel } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";

export type AssignmentResult = {
  assignmentId: string;
  assignedTo: string;
  role: "peer" | "counselor";
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

async function ensureChat(chatId: string) {
  const chat = await ChatSessionModel.findById(chatId).exec();
  if (!chat) {
    throw createServiceError("Chat not found", 404);
  }
  return chat;
}

function addParticipantIfMissing(
  chat: { participants: Array<{ id: string; role: string }> },
  userId: string,
  role: "peer" | "counselor",
) {
  const exists = chat.participants.some(
    (participant) => participant.id === userId && participant.role === role,
  );
  if (!exists) {
    chat.participants.push({ id: userId, role });
  }
}

export const assignmentService = {
  async assignPeer(chatId: string): Promise<AssignmentResult | null> {
    const chat = await ensureChat(chatId);

    if (chat.riskLevel !== undefined && chat.riskLevel >= 3) {
      throw createServiceError("Peer assignment blocked by risk level", 409);
    }

    const existing = await AssignmentModel.findOne({
      chatId: chat._id,
      role: "peer",
      releasedAt: null,
    }).exec();

    if (existing) {
      return {
        assignmentId: existing._id.toString(),
        assignedTo: existing.assignedTo.toString(),
        role: "peer",
      };
    }

    const peer = await PeerProfileModel.findOneAndUpdate(
      {
        isActive: true,
        trainingVerified: true,
        $expr: { $lt: ["$currentChats", "$maxConcurrentChats"] },
      },
      { $inc: { currentChats: 1 } },
      { sort: { currentChats: 1 }, new: true },
    ).exec();

    if (!peer) {
      return null;
    }

    addParticipantIfMissing(chat, peer.userId.toString(), "peer");
    await chat.save();

    const assignment = await AssignmentModel.create({
      chatId: chat._id,
      assignedTo: peer.userId,
      role: "peer",
    });

    return {
      assignmentId: assignment._id.toString(),
      assignedTo: peer.userId.toString(),
      role: "peer",
    };
  },

  async assignCounselor(
    chatId: string,
    specialization?: string,
  ): Promise<AssignmentResult | null> {
    const chat = await ensureChat(chatId);

    const existing = await AssignmentModel.findOne({
      chatId: chat._id,
      role: "counselor",
      releasedAt: null,
    }).exec();

    if (existing) {
      return {
        assignmentId: existing._id.toString(),
        assignedTo: existing.assignedTo.toString(),
        role: "counselor",
      };
    }

    const filter: Record<string, unknown> = {
      $and: [
        { $or: [{ licenseVerified: true }, { isVerified: true }] },
        { $or: [{ isSuspended: { $ne: true } }, { isActive: true }] },
      ],
    };

    if (specialization) {
      filter.specialization = specialization;
    }

    const counselor = await CounselorProfileModel.findOne(filter).exec();
    if (!counselor) {
      return null;
    }

    addParticipantIfMissing(chat, counselor.userId.toString(), "counselor");
    await chat.save();

    const assignment = await AssignmentModel.create({
      chatId: chat._id,
      assignedTo: counselor.userId,
      role: "counselor",
    });

    return {
      assignmentId: assignment._id.toString(),
      assignedTo: counselor.userId.toString(),
      role: "counselor",
    };
  },

  async releaseAssignments(chatId: string): Promise<void> {
    const chatObjectId = new Types.ObjectId(chatId);
    const activeAssignments = await AssignmentModel.find({
      chatId: chatObjectId,
      releasedAt: null,
    }).exec();

    if (activeAssignments.length === 0) {
      return;
    }

    const peerAssignments = activeAssignments.filter(
      (assignment) => assignment.role === "peer",
    );

    if (peerAssignments.length > 0) {
      await PeerProfileModel.updateMany(
        { userId: { $in: peerAssignments.map((a) => a.assignedTo) } },
        { $inc: { currentChats: -1 } },
      ).exec();
    }

    await AssignmentModel.updateMany(
      { chatId: chatObjectId, releasedAt: null },
      { $set: { releasedAt: new Date() } },
    ).exec();
  },

  async notifyEscalation(chatId: string, message: string): Promise<void> {
    await MessageModel.create({
      chatId,
      senderType: "ai",
      content: message,
    });
  },
};
