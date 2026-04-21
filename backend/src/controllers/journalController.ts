import { Request, Response } from "express";
import { journalService } from "../services";
import { successResponse } from "../utils";

export const journalController = {
  createEntry(req: Request, res: Response): void {
    const userId = req.user!.userId;
    const data = journalService.createEntry(userId, req.body);
    res.status(201).json(successResponse(data, "Journal entry saved"));
  },

  listEntries(req: Request, res: Response): void {
    const userId = req.user!.userId;
    const data = journalService.listEntries(userId);
    res.json(successResponse(data));
  },
};
