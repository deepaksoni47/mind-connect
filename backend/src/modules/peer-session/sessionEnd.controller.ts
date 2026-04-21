import { Request, Response, NextFunction } from "express";
import { sessionEndService } from "./sessionEnd.service";

export const sessionEndController = {
  async endSession(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      await sessionEndService.endSession(peerId, chatId);
      res.status(200).json({ success: true });
    } catch (error) {
      next(error);
    }
  },

  async saveNotes(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;
      const { notes } = req.body as { notes: string };
      const result = await sessionEndService.saveNotes(peerId, chatId, notes);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },
};
