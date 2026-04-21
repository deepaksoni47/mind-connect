import { Request, Response, NextFunction } from "express";
import { aiChatService } from "../services";
import { successResponse, errorResponse } from "../utils";

export const chatController = {
  async sendAiMessage(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const data = await aiChatService.processMessage(userId, req.body);
      res.json(successResponse(data));
    } catch (err) {
      next(err);
    }
  },
};
