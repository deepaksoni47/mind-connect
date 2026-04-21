import { Request, Response, NextFunction } from "express";
import { chatService, actorFromSession, populateParticipants } from "./chat.service";
import { successResponse } from "../../utils/apiResponse";

function getActor(req: Request) {
  if (!req.auth) {
    throw Object.assign(new Error("Not authenticated"), { status: 401 });
  }
  return actorFromSession(req.auth);
}

export const chatController = {
  async createChat(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const { type } = req.body as { type: "ai" | "peer" | "counselor" };
      const chat = await chatService.createChat(type, actor);
      res.status(201).json({
        chatId: chat._id.toString(),
        status: chat.status,
      });
    } catch (err) {
      next(err);
    }
  },

  async getChat(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const chat = await chatService.getChat(chatId, actor);
      
      const populatedParticipants = await populateParticipants(chat.participants);

      res.json(
        successResponse({
          chatId: chat._id.toString(),
          type: chat.type,
          status: chat.status,
          participants: populatedParticipants,
          riskLevel: chat.riskLevel,
          createdAt: chat.createdAt?.toISOString?.(),
          endedAt: chat.endedAt?.toISOString?.(),
        }),
      );
    } catch (err) {
      next(err);
    }
  },

  async listMessages(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const limit = Number.parseInt(String(req.query.limit ?? "20"), 10) || 20;
      const cursorParam = req.query.cursor as string | undefined;
      const cursor = cursorParam ? new Date(cursorParam) : undefined;

      const messages = await chatService.listMessages(
        chatId,
        actor,
        limit,
        cursor,
      );
      res.set({
        "Cache-Control":
          "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      });
      res.json({
        messages: messages.map((message) => ({
          id: message._id.toString(),
          senderType: message.senderType,
          content: message.content,
          createdAt: message.createdAt.toISOString(),
        })),
      });
    } catch (err) {
      next(err);
    }
  },

  async listUserUpcomingSessions(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const sessions = await chatService.listUserUpcomingSessions(actor);
      
      const sessionList = sessions.map((s) => ({
        sessionId: s._id.toString(),
        type: s.type,
        status: s.status,
        counselorId: s.counselorId?.toString?.(),
        scheduledAt: s.scheduledAt ? new Date(s.scheduledAt).toISOString() : undefined,
      }));

      res.json(successResponse({ sessions: sessionList }));
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const { content } = req.body as { content: string };
      const message = await chatService.sendMessage(chatId, actor, content);
      res.status(201).json(successResponse(message, "Message sent"));
    } catch (err) {
      next(err);
    }
  },

  async endChat(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const actor = getActor(req);
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const chat = await chatService.endChat(chatId, actor);
      res.json(
        successResponse(
          {
            chatId: chat._id.toString(),
            status: chat.status,
            endedAt: chat.endedAt?.toISOString?.(),
          },
          "Chat ended",
        ),
      );
    } catch (err) {
      next(err);
    }
  },
};
