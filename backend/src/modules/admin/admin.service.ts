import { Types } from "mongoose";
import { PublicPostModel } from "../community/post.model";
import { ModerationLogModel } from "../community/moderation.model";
import { PeerProfileModel } from "../support/peer.model";
import { CounselorProfileModel } from "../support/counselor.model";
import { AdminActionLogModel } from "./admin.model";
import { recordAuditEvent } from "../../shared/observability";

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export const adminService = {
  async getModerationQueue(page: number, limit: number) {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const skip = Math.max(page - 1, 0) * safeLimit;

    const [posts, total] = await Promise.all([
      PublicPostModel.find({ moderationStatus: "pending" })
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(safeLimit)
        .lean()
        .exec(),
      PublicPostModel.countDocuments({ moderationStatus: "pending" }).exec(),
    ]);

    const postIds = posts.map((post) => post._id);
    const logs = await ModerationLogModel.find({ postId: { $in: postIds } })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    const logByPost = new Map<string, (typeof logs)[number]>();
    for (const log of logs) {
      const key = log.postId.toString();
      if (!logByPost.has(key)) {
        logByPost.set(key, log);
      }
    }

    return {
      items: posts.map((post) => {
        const log = logByPost.get(post._id.toString());
        return {
          id: post._id.toString(),
          category: post.category,
          title: post.title,
          description: post.description,
          content: post.content,
          tags: post.tags ?? [],
          authorRole: post.authorRole,
          createdAt: post.createdAt?.toISOString?.(),
          aiSignals: log?.aiSignals ?? [],
          aiSeverityScore: log?.aiSeverityScore ?? 0,
          systemDecision: log?.finalDecision ?? "needs_review",
        };
      }),
      page,
      limit: safeLimit,
      total,
    };
  },

  async decideModeration(
    adminId: string,
    postId: string,
    decision: "approved" | "rejected",
    reason: string,
  ) {
    const post = await PublicPostModel.findById(postId).exec();
    if (!post) {
      throw createServiceError("Post not found", 404);
    }

    post.moderationStatus = decision;
    post.moderationReason = reason;
    post.publishedAt = decision === "approved" ? new Date() : undefined;
    await post.save();

    const latestLog = await ModerationLogModel.findOne({ postId: post._id })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    await ModerationLogModel.create({
      postId: post._id,
      aiSignals: latestLog?.aiSignals ?? [],
      aiSeverityScore: latestLog?.aiSeverityScore ?? 0,
      finalDecision: decision,
      reviewedBy: new Types.ObjectId(adminId),
    });

    await AdminActionLogModel.create({
      adminId: new Types.ObjectId(adminId),
      actionType: "moderation_decision",
      targetEntity: "public_post",
      targetId: post._id.toString(),
      reason,
    });

    await recordAuditEvent({
      eventType: "admin_moderation_decision",
      entityType: "public_post",
      entityId: post._id.toString(),
      performedBy: adminId,
      metadata: { decision },
    });

    return post;
  },

  async updatePeerStatus(
    adminId: string,
    peerId: string,
    isActive: boolean,
    reason: string,
  ) {
    const peer = await PeerProfileModel.findByIdAndUpdate(
      peerId,
      { $set: { isActive } },
      { new: true },
    ).exec();

    if (!peer) {
      throw createServiceError("Peer profile not found", 404);
    }

    await AdminActionLogModel.create({
      adminId: new Types.ObjectId(adminId),
      actionType: "peer_status_update",
      targetEntity: "peer_profile",
      targetId: peer._id.toString(),
      reason,
    });

    await recordAuditEvent({
      eventType: "admin_peer_status",
      entityType: "peer_profile",
      entityId: peer._id.toString(),
      performedBy: adminId,
      metadata: { isActive },
    });

    return peer;
  },

  async updateCounselorStatus(
    adminId: string,
    counselorId: string,
    status: {
      isActive?: boolean;
      isVerified?: boolean;
      licenseVerified?: boolean;
      isSuspended?: boolean;
    },
    reason: string,
  ) {
    const updates: Record<string, unknown> = {};

    if (status.isActive !== undefined) {
      updates.isActive = status.isActive;
      updates.isSuspended = !status.isActive;
    }

    if (status.isSuspended !== undefined) {
      updates.isSuspended = status.isSuspended;
      updates.isActive = !status.isSuspended;
    }

    if (status.isVerified !== undefined) {
      updates.isVerified = status.isVerified;
      updates.licenseVerified = status.isVerified;
      if (status.isVerified) {
        updates.verifiedAt = new Date();
      }
    }

    if (status.licenseVerified !== undefined) {
      updates.licenseVerified = status.licenseVerified;
      updates.isVerified = status.licenseVerified;
      if (status.licenseVerified) {
        updates.verifiedAt = new Date();
      }
    }

    const counselor = await CounselorProfileModel.findByIdAndUpdate(
      counselorId,
      { $set: updates },
      { new: true },
    ).exec();

    if (!counselor) {
      throw createServiceError("Counselor profile not found", 404);
    }

    await AdminActionLogModel.create({
      adminId: new Types.ObjectId(adminId),
      actionType: "counselor_status_update",
      targetEntity: "counselor_profile",
      targetId: counselor._id.toString(),
      reason,
    });

    await recordAuditEvent({
      eventType: "admin_counselor_status",
      entityType: "counselor_profile",
      entityId: counselor._id.toString(),
      performedBy: adminId,
      metadata: {
        isActive: counselor.isActive,
        isVerified: counselor.isVerified,
        licenseVerified: counselor.licenseVerified,
        isSuspended: counselor.isSuspended,
      },
    });

    return counselor;
  },
};
