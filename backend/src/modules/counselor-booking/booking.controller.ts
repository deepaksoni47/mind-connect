import { Request, Response, NextFunction } from "express";
import { counselorBookingService } from "./booking.service";
import { errorResponse } from "../../utils/apiResponse";

export const counselorBookingController = {
  async requestBooking(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.auth) {
        res.status(401).json(errorResponse("Access denied"));
        return;
      }

      const { preferredDay, preferredTime, concerns } = req.body as {
        preferredDay: string;
        preferredTime: string;
        concerns?: string;
      };

      // Create a booking request without a specific counselor
      // Admin/system will assign counselor later
      const result = await counselorBookingService.createBookingRequest({
        requestedBySessionId: req.auth.sessionId,
        preferredDay,
        preferredTime,
        concerns,
      });

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },
};
