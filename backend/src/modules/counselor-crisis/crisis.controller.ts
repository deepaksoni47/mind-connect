import { Request, Response, NextFunction } from "express";
import { counselorCrisisService } from "./crisis.service";
import type { CrisisActionType } from "./crisis.config";
import { errorResponse } from "../../utils/apiResponse";

export const crisisController = {
  async trigger(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const counselorId = req.counselor?.userId;
      if (!counselorId) {
        res.status(401).json(errorResponse("Access denied"));
        return;
      }

      const { chatId, actionType } = req.body as {
        chatId: string;
        actionType: CrisisActionType;
      };

      await counselorCrisisService.triggerAction({
        chatId,
        counselorId,
        actionType,
      });

      res.status(200).json({ triggered: true });
    } catch (error) {
      next(error);
    }
  },
};
