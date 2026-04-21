import { Request, Response, NextFunction } from "express";
import { counselorEscalationService } from "./escalation.service";

export const counselorEscalationController = {
  async listPending(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const cases = await counselorEscalationService.listPending();
      res.status(200).json({ cases });
    } catch (error) {
      next(error);
    }
  },

  async acceptEscalation(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const chatId = Array.isArray(req.params.chatId)
        ? req.params.chatId[0]
        : req.params.chatId;

      const result = await counselorEscalationService.acceptEscalation(
        counselorId,
        chatId,
      );

      res.status(200).json({ accepted: true, chatId: result.chatId });
    } catch (error) {
      next(error);
    }
  },
};
