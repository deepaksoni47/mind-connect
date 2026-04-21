import { Request, Response } from "express";
import { peerDashboardService } from "./peerDashboard.service";

export const peerDashboardController = {
  async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const summary = await peerDashboardService.getSummary(peerId);
      res.status(200).json(summary);
    } catch {
      res.status(500).json({ message: "Unable to load dashboard" });
    }
  },

  async getActiveChats(req: Request, res: Response): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const chats = await peerDashboardService.getActiveChats(peerId);
      res.status(200).json({ chats });
    } catch {
      res.status(500).json({ message: "Unable to load chats" });
    }
  },

  async getTrainingResources(_req: Request, res: Response): Promise<void> {
    try {
      const resources = await peerDashboardService.getTrainingResources();
      res.status(200).json({ resources });
    } catch {
      res.status(500).json({ message: "Unable to load resources" });
    }
  },
};
