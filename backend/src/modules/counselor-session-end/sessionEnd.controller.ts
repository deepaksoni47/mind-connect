import { Request, Response, NextFunction } from "express";
import { counselorSessionEndService } from "./sessionEnd.service";

export const counselorSessionEndController = {
  async endSession(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const sessionId = Array.isArray(req.params.sessionId)
        ? req.params.sessionId[0]
        : req.params.sessionId;

      await counselorSessionEndService.endSession(counselorId, sessionId);

      res.status(200).json({ ended: true });
    } catch (error) {
      next(error);
    }
  },
};
