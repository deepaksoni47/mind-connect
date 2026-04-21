import { ChatSessionModel } from "../chat/chat.model";
import { chatEvents } from "../chat/chat.events";
import { PeerProfileModel } from "../peer-auth/peerProfile.model";
import { PeerAvailabilityModel } from "../peer-availability/availability.model";
import { availabilityService } from "../peer-availability/availability.service";
import { queueService } from "../peer-availability/queue.service";
import { ChatAssignmentModel } from "./assignment.model";
import { assignmentEvents } from "./assignment.events";
import { assignmentQueue } from "./assignment.queue";

const OFFER_TTL_SECONDS = 30;
const OFFER_RETRY_LIMIT = 5;

export type OfferResult = {
  chatId: string;
  peerId: string;
  expiresIn: number;
};

export type OfferDecision = {
  ok: boolean;
  reason?: string;
};

function scheduleOfferTimeout(chatId: string, peerId: string) {
  setTimeout(
    () => {
      void peerAssignmentService.expireOffer(chatId, peerId);
    },
    (OFFER_TTL_SECONDS + 1) * 1000,
  );
}

async function ensureChat(chatId: string) {
  const chat = await ChatSessionModel.findById(chatId).exec();
  if (!chat) {
    throw new Error("Chat not found");
  }
  return chat;
}

async function requeuePeerIfAvailable(peerId: string): Promise<void> {
  const availability = await PeerAvailabilityModel.findOne({ peerId }).exec();
  if (!availability || availability.status !== "available") {
    return;
  }

  const profile = await PeerProfileModel.findOne({ userId: peerId }).exec();
  if (!profile) {
    return;
  }

  if (profile.currentChats >= profile.maxConcurrentChats) {
    return;
  }

  await queueService.addPeer(peerId, profile.currentChats);
}

export const peerAssignmentService = {
  async offerChat(chatId: string): Promise<OfferResult | null> {
    await queueService.assertAvailable();

    const chat = await ensureChat(chatId);
    if (chat.type !== "peer" || chat.status !== "active") {
      return null;
    }

    const existingAccepted = await ChatAssignmentModel.findOne({
      chatId: chat._id,
      status: "accepted",
    }).exec();

    if (existingAccepted) {
      return null;
    }

    const lockedPeer = await assignmentQueue.getChatOfferPeer(chatId);
    if (lockedPeer) {
      return null;
    }

    await ChatAssignmentModel.updateMany(
      { chatId: chat._id, status: "offered" },
      { $set: { status: "expired", respondedAt: new Date() } },
    ).exec();

    for (let attempt = 0; attempt < OFFER_RETRY_LIMIT; attempt += 1) {
      const peerId = await queueService.popNextPeer();
      if (!peerId) {
        return null;
      }

      const peerLockOk = await assignmentQueue.tryLockPeer(
        peerId,
        chatId,
        OFFER_TTL_SECONDS,
      );

      if (!peerLockOk) {
        await requeuePeerIfAvailable(peerId);
        continue;
      }

      const chatLockOk = await assignmentQueue.tryLockChat(
        chatId,
        peerId,
        OFFER_TTL_SECONDS,
      );

      if (!chatLockOk) {
        await assignmentQueue.releasePeerLock(peerId);
        await requeuePeerIfAvailable(peerId);
        return null;
      }

      await ChatAssignmentModel.create({
        chatId: chat._id,
        peerId,
        status: "offered",
        offeredAt: new Date(),
      });

      assignmentEvents.emit("offer:created", {
        chatId,
        peerId,
        expiresIn: OFFER_TTL_SECONDS,
      });

      scheduleOfferTimeout(chatId, peerId);

      return { chatId, peerId, expiresIn: OFFER_TTL_SECONDS };
    }

    return null;
  },

  async acceptOffer(peerId: string, chatId: string): Promise<OfferDecision> {
    const lockedPeer = await assignmentQueue.getChatOfferPeer(chatId);
    if (lockedPeer !== peerId) {
      return { ok: false, reason: "Offer expired" };
    }

    const assignment = await ChatAssignmentModel.findOne({
      chatId,
      peerId,
      status: "offered",
    }).exec();

    if (!assignment) {
      return { ok: false, reason: "Offer not found" };
    }

    assignment.status = "accepted";
    assignment.respondedAt = new Date();
    await assignment.save();

    const chat = await ensureChat(chatId);
    const hasParticipant = chat.participants.some(
      (participant) => participant.id === peerId && participant.role === "peer",
    );

    if (!hasParticipant) {
      chat.participants.push({ id: peerId, role: "peer" });
      await chat.save();
    }

    await availabilityService.recordChatStarted(peerId);
    await requeuePeerIfAvailable(peerId);

    await assignmentQueue.releaseChatLock(chatId);
    await assignmentQueue.releasePeerLock(peerId);

    chatEvents.emit("chat:assigned", { chatId, peerId });
    assignmentEvents.emit("offer:accepted", { chatId, peerId });

    return { ok: true };
  },

  async declineOffer(peerId: string, chatId: string): Promise<OfferDecision> {
    const lockedPeer = await assignmentQueue.getChatOfferPeer(chatId);
    if (lockedPeer !== peerId) {
      return { ok: false, reason: "Offer expired" };
    }

    const assignment = await ChatAssignmentModel.findOne({
      chatId,
      peerId,
      status: "offered",
    }).exec();

    if (!assignment) {
      return { ok: false, reason: "Offer not found" };
    }

    assignment.status = "declined";
    assignment.respondedAt = new Date();
    await assignment.save();

    await assignmentQueue.releaseChatLock(chatId);
    await assignmentQueue.releasePeerLock(peerId);

    await requeuePeerIfAvailable(peerId);

    await this.offerChat(chatId);

    return { ok: true };
  },

  async expireOffer(chatId: string, peerId: string): Promise<void> {
    const lockedPeer = await assignmentQueue.getChatOfferPeer(chatId);
    if (lockedPeer) {
      return;
    }

    const assignment = await ChatAssignmentModel.findOne({
      chatId,
      peerId,
      status: "offered",
    }).exec();

    if (!assignment) {
      return;
    }

    assignment.status = "expired";
    assignment.respondedAt = new Date();
    await assignment.save();

    await assignmentQueue.releasePeerLock(peerId);
    await requeuePeerIfAvailable(peerId);

    await this.offerChat(chatId);
  },
};
