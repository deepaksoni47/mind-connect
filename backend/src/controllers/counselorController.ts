import { Request, Response } from "express";
import { counselorService } from "../services";
import { successResponse } from "../utils";

export const counselorController = {
  createBooking(req: Request, res: Response): void {
    const userId = req.user!.userId;
    const data = counselorService.createBooking(userId, req.body);
    res.status(201).json(successResponse(data, "Booking request submitted"));
  },
};
