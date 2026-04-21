import { Request, Response, NextFunction } from "express";
import { counselorChatService } from "./counselorChat.service";
import { errorResponse } from "../../utils/apiResponse";

export const counselorChatController = {
  async listMessages(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const sessionId = Array.isArray(req.params.sessionId)
        ? req.params.sessionId[0]
        : req.params.sessionId;

      const limit = req.query.limit ? Number(req.query.limit) : 50;
      if (Number.isNaN(limit)) {
        res.status(400).json(errorResponse("Invalid limit"));
        return;
      }

      const cursor = req.query.cursor
        ? new Date(String(req.query.cursor))
        : undefined;
      if (cursor && Number.isNaN(cursor.getTime())) {
        res.status(400).json(errorResponse("Invalid cursor"));
        return;
      }

      const messages = await counselorChatService.listMessages(
        counselorId,
        sessionId,
        limit,
        cursor,
      );

      res.status(200).json({ messages });
    } catch (error) {
      next(error);
    }
  },
};
