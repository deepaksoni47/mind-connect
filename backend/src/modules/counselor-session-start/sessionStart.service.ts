import { ChatSessionModel } from "../chat/chat.model";
import { recordAuditEvent } from "../../shared/observability";
import { env } from "../../config";
import { sessionEvents } from "./sessionStart.events";

export type SessionStartResult = {
  sessionId: string;
  startedAt: string;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function getWindowBounds(scheduledAt: Date) {
  const earlyMs = env.counselorSessionEarlyMinutes * 60_000;
  const lateMs = env.counselorSessionLateMinutes * 60_000;
  return {
    earliest: new Date(scheduledAt.getTime() - earlyMs),
    latest: new Date(scheduledAt.getTime() + lateMs),
  };
}

export const sessionStartService = {
  async startSession(
    counselorId: string,
    sessionId: string,
  ): Promise<SessionStartResult> {
    const session = await ChatSessionModel.findById(sessionId).exec();
    if (!session) {
      throw createServiceError("Session not found", 404);
    }

    if (session.type !== "counselor") {
      throw createServiceError("Access denied", 403);
    }

    if (
      !session.counselorId ||
      session.counselorId.toString() !== counselorId
    ) {
      throw createServiceError("Access denied", 403);
    }

    if (session.status === "active") {
      throw createServiceError("Session already started", 409);
    }

    if (session.status !== "scheduled") {
      throw createServiceError("Session cannot be started", 409);
    }

    if (!session.scheduledAt) {
      throw createServiceError("Session schedule missing", 409);
    }

    const now = new Date();
    const { earliest, latest } = getWindowBounds(session.scheduledAt);

    // Enforce time window for professional boundary safeguards.
    if (now < earliest || now > latest) {
      throw createServiceError("Session outside allowed window", 409);
    }

    session.status = "active";
    session.startedAt = now;
    await session.save();

    const startedAt = now.toISOString();

    sessionEvents.emit("session:started", {
      sessionId: session._id.toString(),
      counselorId,
      startedAt,
    });

    await recordAuditEvent({
      eventType: "counselor_session_started",
      entityType: "chat",
      entityId: session._id.toString(),
      performedBy: counselorId,
      metadata: { scheduledAt: session.scheduledAt.toISOString() },
    });

    return {
      sessionId: session._id.toString(),
      startedAt,
    };
  },
};
