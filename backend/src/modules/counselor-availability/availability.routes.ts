import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorAvailabilityController } from "./availability.controller";

const router = Router();

/**
 * POST /counselor/availability
 * Replace counselor weekly availability schedule.
 */
router.post(
  "/availability",
  counselorAuthMiddleware,
  counselorAvailabilityController.setAvailability,
);

/**
 * GET /counselor/availability
 * Return counselor weekly availability schedule.
 */
router.get(
  "/availability",
  counselorAuthMiddleware,
  counselorAvailabilityController.getAvailability,
);

export default router;
