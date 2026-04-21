import { Request, Response } from "express";
import { crisisService } from "../services";
import { successResponse } from "../utils";

export const crisisController = {
  getResources(req: Request, res: Response): void {
    const region = req.query.region as string | undefined;
    const data = crisisService.getResources(region);
    res.json(successResponse(data));
  },
};
