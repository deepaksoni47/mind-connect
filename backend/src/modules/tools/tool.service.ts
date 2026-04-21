import { StressToolModel, type ToolType } from "./tool.model";
import { ToolSessionModel } from "./session.model";
import { ChatSessionModel } from "../chat/chat.model";
import { MessageModel } from "../chat/message.model";
import { crisisProtocol } from "../moderator/crisis.protocol";

export type ToolSessionResult = {
  sessionId: string;
  toolId: string;
  startedAt: string;
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

export const toolService = {
  async listTools(type?: ToolType) {
    // Return only static tool definitions; no personalization or profiling.
    const filter: Record<string, unknown> = { isActive: true };
    if (type) {
      filter.type = type;
    }

    return StressToolModel.find(filter).sort({ name: 1 }).lean().exec();
  },

  async startSession(toolId: string, sessionOwnerId: string) {
    const tool = await StressToolModel.findOne({
      _id: toolId,
      isActive: true,
    }).exec();
    if (!tool) {
      throw createServiceError("Tool not found", 404);
    }

    const session = await ToolSessionModel.create({
      toolId: tool._id,
      sessionOwnerId,
    });

    return {
      sessionId: session._id.toString(),
      toolId: tool._id.toString(),
      startedAt: session.startedAt.toISOString(),
    } as ToolSessionResult;
  },

  async completeSession(toolId: string, sessionOwnerId: string) {
    const session = await ToolSessionModel.findOne({
      toolId,
      sessionOwnerId,
      completedAt: null,
    })
      .sort({ startedAt: -1 })
      .exec();

    if (!session) {
      throw createServiceError("Active tool session not found", 404);
    }

    session.completedAt = new Date();
    await session.save();

    return { completedAt: session.completedAt.toISOString() };
  },

  async suggestToolsForChat(chatId: string): Promise<void> {
    const chat = await ChatSessionModel.findById(chatId).exec();
    if (!chat) {
      return;
    }

    if ((chat.riskLevel ?? 0) < 2) {
      return;
    }

    const suggestion = `${crisisProtocol.helplineBanner} You can also try a short grounding or breathing exercise if it feels helpful.`;

    await MessageModel.create({
      chatId: chat._id,
      senderType: "ai",
      content: suggestion,
    });
  },
};
