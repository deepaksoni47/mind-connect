import { startSession, Types } from "mongoose";
import { ChatSessionModel } from "../chat/chat.model";
import { CounselorSessionReportModel } from "../counselor-notes/report.model";
import { SessionBookingModel } from "../counselor-booking/booking.model";
import { recordAuditEvent } from "../../shared/observability";
import { sessionEndEvents } from "./sessionEnd.events";

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export const counselorSessionEndService = {
  async endSession(counselorId: string, sessionId: string): Promise<void> {
    if (!Types.ObjectId.isValid(sessionId)) {
      throw createServiceError("Session not found", 404);
    }

    const session = await startSession();
    const now = new Date();

    let endedSessionId: string | null = null;

    try {
      await session.withTransaction(async () => {
        const chat = await ChatSessionModel.findById(sessionId)
          .session(session)
          .exec();

        if (!chat) {
          throw createServiceError("Session not found", 404);
        }

        if (chat.type !== "counselor") {
          throw createServiceError("Access denied", 403);
        }

        if (!chat.counselorId || chat.counselorId.toString() !== counselorId) {
          throw createServiceError("Access denied", 403);
        }

        if (chat.status === "ended") {
          endedSessionId = chat._id.toString();
          return;
        }

        if (chat.status !== "active") {
          throw createServiceError("Session is not active", 409);
        }

        const report = await CounselorSessionReportModel.findOne({
          chatId: chat._id,
        })
          .session(session)
          .exec();

        if (!report) {
          throw createServiceError(
            "Report required before ending session",
            409,
          );
        }

        // Compliance safeguard: end session and lock further interaction.
        chat.status = "ended";
        chat.endedAt = now;
        await chat.save({ session });

        if (chat.bookingId) {
          await SessionBookingModel.updateOne(
            { _id: chat.bookingId, status: "confirmed" },
            { $set: { status: "completed" } },
            { session },
          ).exec();
        }

        endedSessionId = chat._id.toString();
      });
    } finally {
      session.endSession();
    }

    if (!endedSessionId) {
      return;
    }

    sessionEndEvents.emit("session:ended", {
      sessionId: endedSessionId,
      counselorId,
    });

    await recordAuditEvent({
      eventType: "counselor_session_ended",
      entityType: "chat",
      entityId: endedSessionId,
      performedBy: counselorId,
    });
  },
};
