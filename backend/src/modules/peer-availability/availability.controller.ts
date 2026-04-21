import { Request, Response } from "express";
import { availabilityService } from "./availability.service";

export const availabilityController = {
  async setAvailability(req: Request, res: Response): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const { status } = req.body as {
        status: "available" | "busy" | "offline";
      };
      const result = await availabilityService.setAvailability(peerId, status);
      res.status(200).json(result);
    } catch {
      res.status(503).json({ message: "Availability service unavailable" });
    }
  },

  async getAvailability(req: Request, res: Response): Promise<void> {
    try {
      const peerId = req.peer!.userId;
      const result = await availabilityService.getAvailability(peerId);
      res.status(200).json(result);
    } catch {
      res.status(500).json({ message: "Unable to load availability" });
    }
  },
};
