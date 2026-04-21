import { Request, Response } from "express";
import { counselorAvailabilityService } from "./availability.service";
import {
  availabilityPayloadSchema,
  normalizeWeeklySchedule,
  validateWeeklySchedule,
  validateTimeZone,
} from "./availability.validator";
import { errorResponse } from "../../utils/apiResponse";

export const counselorAvailabilityController = {
  async setAvailability(req: Request, res: Response): Promise<void> {
    const parseResult = availabilityPayloadSchema.safeParse(req.body);
    if (!parseResult.success) {
      res
        .status(400)
        .json(errorResponse("Validation failed", parseResult.error.flatten()));
      return;
    }

    try {
      const counselorId = req.counselor!.userId;
      const weeklySchedule = normalizeWeeklySchedule(
        parseResult.data.weeklySchedule,
      );
      validateWeeklySchedule(weeklySchedule);
      validateTimeZone(parseResult.data.timezone);

      await counselorAvailabilityService.upsertAvailability(
        counselorId,
        weeklySchedule,
        parseResult.data.timezone,
      );

      res.status(200).json({ saved: true });
    } catch (error) {
      res
        .status(400)
        .json(errorResponse("Invalid availability", (error as Error).message));
    }
  },

  async getAvailability(req: Request, res: Response): Promise<void> {
    try {
      const counselorId = req.counselor!.userId;
      const availability =
        await counselorAvailabilityService.getAvailability(counselorId);

      if (!availability) {
        res.status(200).json({ weeklySchedule: null, timezone: null });
        return;
      }

      res.status(200).json(availability);
    } catch {
      res.status(500).json({ message: "Unable to load availability" });
    }
  },
};
