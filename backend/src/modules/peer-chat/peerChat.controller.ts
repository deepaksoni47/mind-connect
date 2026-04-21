import { Request, Response, NextFunction } from "express";
import { peerChatService } from "./peerChat.service";

export const peerChatController = {
  async listMessages(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const limit = Number.parseInt(String(req.query.limit ?? "20"), 10) || 20;
      const messages = await peerChatService.listMessages(
        peerId,
        chatId,
        limit,
      );
      res.set({
        "Cache-Control":
          "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      });
      res.status(200).json({ messages });
    } catch (error) {
      next(error);
    }
  },

  async endChat(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const chat = await peerChatService.endChat(peerId, chatId);
      res.status(200).json({
        chatId: chat._id.toString(),
        status: chat.status,
        endedAt: chat.endedAt?.toISOString(),
      });
    } catch (error) {
      next(error);
    }
  },
};
