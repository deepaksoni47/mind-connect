import { Request, Response } from "express";
import { peerMatchService } from "../services";
import { successResponse } from "../utils";

export const peerController = {
  requestMatch(req: Request, res: Response): void {
    const userId = req.user!.userId;
    const data = peerMatchService.requestMatch(userId, req.body);
    res.json(successResponse(data));
  },

  sendMessage(req: Request, res: Response): void {
    const data = peerMatchService.sendMessage(req.body);
    res.json(successResponse(data));
  },
};
