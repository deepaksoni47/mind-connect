import { Types } from "mongoose";
import { ChatSessionModel, type ChatSessionDocument } from "../chat/chat.model";
import { CounselorSessionNoteModel } from "./notes.model";
import { CounselorSessionReportModel } from "./report.model";
import { recordAuditEvent } from "../../shared/observability";

export type ReportPayload = {
  summary: string;
  riskAssessment: "low" | "medium" | "high";
  followUpRecommended: boolean;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function ensureCounselorOwnsSession(
  chat: ChatSessionDocument | null,
  counselorId: string,
): ChatSessionDocument {
  if (!chat) {
    throw createServiceError("Session not found", 404);
  }

  if (chat.type !== "counselor") {
    throw createServiceError("Access denied", 403);
  }

  if (!chat.counselorId || chat.counselorId.toString() !== counselorId) {
    throw createServiceError("Access denied", 403);
  }

  return chat;
}

export const counselorNotesService = {
  async createNote(
    counselorId: string,
    sessionId: string,
    content: string,
  ): Promise<void> {
    const trimmed = content?.trim?.() ?? "";
    if (trimmed.length === 0) {
      throw createServiceError("Note content is required", 400);
    }

    const chat = ensureCounselorOwnsSession(
      await ChatSessionModel.findById(sessionId).exec(),
      counselorId,
    );

    if (chat.status !== "active") {
      throw createServiceError("Session is not active", 409);
    }

    // Legal constraint: notes are append-only and internal.
    await CounselorSessionNoteModel.create({
      chatId: chat._id,
      counselorId: new Types.ObjectId(counselorId),
      content: trimmed,
    });

    await recordAuditEvent({
      eventType: "counselor_session_note",
      entityType: "chat",
      entityId: chat._id.toString(),
      performedBy: counselorId,
    });
  },

  async createReport(
    counselorId: string,
    sessionId: string,
    payload: ReportPayload,
  ): Promise<void> {
    const summary = payload.summary?.trim?.() ?? "";
    if (summary.length === 0) {
      throw createServiceError("Report summary is required", 400);
    }

    const chat = ensureCounselorOwnsSession(
      await ChatSessionModel.findById(sessionId).exec(),
      counselorId,
    );

    if (chat.status !== "active") {
      throw createServiceError("Session is not active", 409);
    }

    const existing = await CounselorSessionReportModel.findOne({
      chatId: chat._id,
    }).exec();

    if (existing) {
      throw createServiceError("Report already submitted", 409);
    }

    await CounselorSessionReportModel.create({
      chatId: chat._id,
      counselorId: new Types.ObjectId(counselorId),
      summary,
      riskAssessment: payload.riskAssessment,
      followUpRecommended: payload.followUpRecommended,
    });

    await recordAuditEvent({
      eventType: "counselor_session_report",
      entityType: "chat",
      entityId: chat._id.toString(),
      performedBy: counselorId,
      metadata: {
        riskAssessment: payload.riskAssessment,
        followUpRecommended: payload.followUpRecommended,
      },
    });
  },
};
