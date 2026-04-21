import { Router } from "express";
import { z } from "zod";
import { paymentController } from "./payment.controller";
import { handlePaymentWebhook } from "./webhook.handler";
import { authenticate, authorizeRoles } from "../../middlewares";
import { validate } from "../../middlewares/validate";

const router = Router();

const createSchema = z.object({
  chatId: z.string().min(1),
  counselorId: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().min(3).max(5),
  gateway: z.enum(["stripe", "razorpay"]),
});

const refundSchema = z.object({
  intentId: z.string().min(1),
  amount: z.number().positive().optional(),
});

router.post(
  "/create-intent",
  authenticate,
  validate(createSchema),
  paymentController.createIntent,
);

router.post(
  "/refund",
  authenticate,
  authorizeRoles(["admin"]),
  validate(refundSchema),
  paymentController.refund,
);

// Webhook uses raw body in app.ts; no auth middleware.
router.post("/webhook", async (req, res, next) => {
  try {
    const rawBody = req.body.toString("utf8");
    await handlePaymentWebhook(rawBody, req.headers);
    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
});

export default router;
