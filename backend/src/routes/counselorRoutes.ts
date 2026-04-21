import { Router } from "express";
import { counselorController } from "../controllers";
import { anonymousAuth, validate } from "../middlewares";
import { CounselorBookingRequestSchema } from "../types";

const router = Router();

/**
 * POST /counselor/bookings
 * Submit a counselor booking request.
 */
router.post(
  "/bookings",
  anonymousAuth,
  validate(CounselorBookingRequestSchema),
  counselorController.createBooking,
);

export default router;
