import { Request, Response, NextFunction } from "express";
import { sessionStartService } from "./sessionStart.service";

export const sessionStartController = {
  async startSession(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const sessionId = Array.isArray(req.params.sessionId)
        ? req.params.sessionId[0]
        : req.params.sessionId;

      const result = await sessionStartService.startSession(
        counselorId,
        sessionId,
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },
};
