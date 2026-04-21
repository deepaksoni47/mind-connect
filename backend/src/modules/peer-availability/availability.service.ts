import { PeerProfileModel } from "../peer-auth/peerProfile.model";
import {
  PeerAvailabilityModel,
  type AvailabilityStatus,
} from "./availability.model";
import { queueService } from "./queue.service";

export type AvailabilityResult = {
  status: AvailabilityStatus;
};

export const availabilityService = {
  async setAvailability(
    peerId: string,
    requestedStatus: AvailabilityStatus,
  ): Promise<AvailabilityResult> {
    await queueService.assertAvailable();

    const profile = await PeerProfileModel.findOne({ userId: peerId }).exec();
    const currentChats = profile?.currentChats ?? 0;
    const maxConcurrentChats = profile?.maxConcurrentChats ?? 0;

    let status: AvailabilityStatus = requestedStatus;

    // Force busy if peer is at or over capacity.
    if (requestedStatus === "available" && currentChats >= maxConcurrentChats) {
      status = "busy";
    }

    await PeerAvailabilityModel.findOneAndUpdate(
      { peerId },
      { status, manualStatus: requestedStatus },
      { upsert: true, new: true },
    ).exec();

    if (status === "available") {
      await queueService.addPeer(peerId, currentChats);
    } else {
      await queueService.removePeer(peerId);
    }

    return { status };
  },

  async getAvailability(peerId: string): Promise<AvailabilityResult> {
    const availability = await PeerAvailabilityModel.findOne({ peerId }).exec();
    if (!availability) {
      return { status: "offline" };
    }
    return { status: availability.status };
  },

  async recordChatStarted(peerId: string): Promise<void> {
    const profile = await PeerProfileModel.findOneAndUpdate(
      { userId: peerId },
      { $inc: { currentChats: 1 } },
      { new: true },
    ).exec();

    if (!profile) {
      return;
    }

    if (profile.currentChats >= profile.maxConcurrentChats) {
      await PeerAvailabilityModel.findOneAndUpdate(
        { peerId },
        { status: "busy" },
        { upsert: true },
      ).exec();
      await queueService.removePeer(peerId);
    }
  },

  async recordChatEnded(peerId: string): Promise<void> {
    const profile = await PeerProfileModel.findOneAndUpdate(
      { userId: peerId },
      { $inc: { currentChats: -1 } },
      { new: true },
    ).exec();

    if (!profile) {
      return;
    }

    if (profile.currentChats < 0) {
      profile.currentChats = 0;
      await profile.save();
    }

    const availability = await PeerAvailabilityModel.findOne({ peerId }).exec();
    if (!availability) {
      return;
    }

    if (
      availability.manualStatus === "available" &&
      profile.currentChats < profile.maxConcurrentChats
    ) {
      availability.status = "available";
      await availability.save();
      await queueService.addPeer(peerId, profile.currentChats);
    }
  },

  async rebuildQueueFromDb(): Promise<void> {
    await queueService.assertAvailable();

    const availables = await PeerAvailabilityModel.find({
      status: "available",
    })
      .lean()
      .exec();

    if (availables.length === 0) {
      await queueService.resetQueue([]);
      return;
    }

    const peerIds = availables.map((doc) => doc.peerId.toString());
    const profiles = await PeerProfileModel.find({
      userId: { $in: peerIds },
    })
      .lean()
      .exec();

    const scoreByPeer = new Map(
      profiles.map((profile) => [
        profile.userId.toString(),
        profile.currentChats,
      ]),
    );

    const entries = peerIds
      .map((peerId) => ({ peerId, score: scoreByPeer.get(peerId) ?? 0 }))
      .filter((entry) => entry.score >= 0);

    await queueService.resetQueue(entries);
  },
};
