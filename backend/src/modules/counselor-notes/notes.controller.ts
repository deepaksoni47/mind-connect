import { Request, Response, NextFunction } from "express";
import { counselorNotesService } from "./notes.service";
import { errorResponse } from "../../utils/apiResponse";

export const counselorNotesController = {
  async createNote(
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

      const sessionId = Array.isArray(req.params.sessionId)
        ? req.params.sessionId[0]
        : req.params.sessionId;
      const { content } = req.body as { content: string };

      await counselorNotesService.createNote(counselorId, sessionId, content);
      res.status(200).json({ saved: true });
    } catch (error) {
      next(error);
    }
  },

  async createReport(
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

      const sessionId = Array.isArray(req.params.sessionId)
        ? req.params.sessionId[0]
        : req.params.sessionId;

      const { summary, riskAssessment, followUpRecommended } = req.body as {
        summary: string;
        riskAssessment: "low" | "medium" | "high";
        followUpRecommended: boolean;
      };

      await counselorNotesService.createReport(counselorId, sessionId, {
        summary,
        riskAssessment,
        followUpRecommended,
      });

      res.status(200).json({ submitted: true });
    } catch (error) {
      next(error);
    }
  },
};
