import { Request, Response, NextFunction } from "express";
import { paymentService } from "./payment.service";
import { successResponse } from "../../utils/apiResponse";

export const paymentController = {
  async createIntent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const payload = req.body as {
        chatId: string;
        counselorId: string;
        amount: number;
        currency: string;
        gateway: "stripe" | "razorpay";
      };

      const intent = await paymentService.createIntent(payload);
      res.status(201).json(successResponse(intent));
    } catch (error) {
      next(error);
    }
  },

  async refund(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { intentId, amount } = req.body as {
        intentId: string;
        amount?: number;
      };

      const intent = await paymentService.refundPayment(intentId, amount);
      res.json(successResponse({ status: intent.status }));
    } catch (error) {
      next(error);
    }
  },
};
