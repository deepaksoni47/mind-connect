import { Request, Response } from "express";
import { authService } from "../services";
import { successResponse } from "../utils";

export const authController = {
  createAnonymousSession(_req: Request, res: Response): void {
    const data = authService.createAnonymousSession();
    res.status(201).json(successResponse(data, "Anonymous session created"));
  },
};
