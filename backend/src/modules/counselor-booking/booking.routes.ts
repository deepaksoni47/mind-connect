import { Router } from "express";
import { z } from "zod";
import { counselorBookingController } from "./booking.controller";
import { authenticate } from "../../middlewares";
import { validate } from "../../middlewares/validate";

const router = Router();

const bookingSchema = z.object({
  preferredDay: z.string().min(1),
  preferredTime: z.string().min(1),
  concerns: z.string().optional(),
});

/**
 * POST /counselor/bookings/request
 * Request a counselor booking with preferred time.
 */
router.post(
  "/bookings/request",
  authenticate,
  validate(bookingSchema),
  counselorBookingController.requestBooking,
);

export default router;
