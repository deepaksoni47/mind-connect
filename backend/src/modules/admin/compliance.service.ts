import { Types } from "mongoose";
import {
  ConsentRecordModel,
  DeletionRequestModel,
  AdminActionLogModel,
} from "./admin.model";
import { JournalEntryModel } from "../journal/journal.model";
import { PublicPostModel } from "../community/post.model";
import { ModerationLogModel } from "../community/moderation.model";
import { ToolSessionModel } from "../tools/session.model";
import { ChatSessionModel } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { AssignmentModel } from "../support/assignment.model";
import { RiskLogModel } from "../moderator/risklog.model";
import { PaymentIntentModel } from "../payments/payment.model";
import { TransactionLogModel } from "../payments/transaction.model";
import { recordAuditEvent } from "../../shared/observability";

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export const complianceService = {
  async recordConsent(
    sessionId: string,
    consentType: string,
    granted: boolean,
  ) {
    return ConsentRecordModel.create({ sessionId, consentType, granted });
  },

  async processDeletionRequest(
    adminId: string,
    sessionId: string,
    reason: string,
  ) {
    const request = await DeletionRequestModel.findOne({
      sessionId,
      status: "pending",
    }).exec();

    const deletionRequest =
      request ??
      (await DeletionRequestModel.create({
        sessionId,
        status: "pending",
      }));

    const posts = await PublicPostModel.find({
      $or: [{ authorSessionId: sessionId }, { authorOwnerId: sessionId }],
    })
      .select("_id")
      .lean()
      .exec();
    const postIds = posts.map((post) => post._id);

    if (postIds.length > 0) {
      await ModerationLogModel.deleteMany({ postId: { $in: postIds } }).exec();
      await PublicPostModel.deleteMany({ _id: { $in: postIds } }).exec();
    }

    await JournalEntryModel.deleteMany({ ownerSessionId: sessionId }).exec();
    await ToolSessionModel.deleteMany({ sessionOwnerId: sessionId }).exec();

    const chats = await ChatSessionModel.find({
      "participants.id": sessionId,
    })
      .select("_id")
      .lean()
      .exec();

    const chatIds = chats.map((chat) => chat._id);

    if (chatIds.length > 0) {
      await MessageModel.deleteMany({ chatId: { $in: chatIds } }).exec();
      await AssignmentModel.deleteMany({ chatId: { $in: chatIds } }).exec();
      await RiskLogModel.deleteMany({ chatId: { $in: chatIds } }).exec();

      const paymentIntents = await PaymentIntentModel.find({
        chatId: { $in: chatIds },
      })
        .select("_id")
        .lean()
        .exec();
      const intentIds = paymentIntents.map((intent) => intent._id);
      if (intentIds.length > 0) {
        await TransactionLogModel.deleteMany({
          paymentIntentId: { $in: intentIds },
        }).exec();
        await PaymentIntentModel.deleteMany({ _id: { $in: intentIds } }).exec();
      }

      await ChatSessionModel.deleteMany({ _id: { $in: chatIds } }).exec();
    }

    deletionRequest.status = "completed";
    deletionRequest.processedAt = new Date();
    await deletionRequest.save();

    await AdminActionLogModel.create({
      adminId: new Types.ObjectId(adminId),
      actionType: "data_deletion",
      targetEntity: "session",
      targetId: sessionId,
      reason,
    });

    await recordAuditEvent({
      eventType: "data_deletion",
      entityType: "session",
      entityId: sessionId,
      performedBy: adminId,
    });

    return deletionRequest;
  },
};
