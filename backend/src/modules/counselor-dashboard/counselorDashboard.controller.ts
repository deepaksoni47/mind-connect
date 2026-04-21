import { Request, Response } from "express";
import { counselorDashboardService } from "./counselorDashboard.service";

export const counselorDashboardController = {
  async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const summary = await counselorDashboardService.getSummary(counselorId);
      res.status(200).json(summary);
    } catch {
      res.status(500).json({ message: "Unable to load dashboard" });
    }
  },

  async getUpcomingSessions(req: Request, res: Response): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const sessions =
        await counselorDashboardService.getUpcomingSessions(counselorId);
      // Privacy boundary: return session timing only.
      res.status(200).json({ sessions });
    } catch {
      res.status(500).json({ message: "Unable to load sessions" });
    }
  },

  async getPendingEscalations(req: Request, res: Response): Promise<void> {
    try {
      const cases = await counselorDashboardService.getPendingEscalations();
      // Privacy boundary: return risk metadata only.
      res.status(200).json({ cases });
    } catch {
      res.status(500).json({ message: "Unable to load escalations" });
    }
  },

  async getAvailabilityStatus(req: Request, res: Response): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const configured =
        await counselorDashboardService.getAvailabilityStatus(counselorId);
      res.status(200).json({ configured });
    } catch {
      res.status(500).json({ message: "Unable to load availability" });
    }
  },
};
