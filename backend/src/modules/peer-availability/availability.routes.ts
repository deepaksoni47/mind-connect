import { Router } from "express";
import { z } from "zod";
import { peerAuthMiddleware } from "../peer-auth/peerAuth.middleware";
import { validate } from "../../middlewares/validate";
import { availabilityController } from "./availability.controller";

const router = Router();

const availabilitySchema = z.object({
  status: z.enum(["available", "busy", "offline"]),
});

/**
 * POST /peer/availability
 * Toggle peer availability.
 */
router.post(
  "/availability",
  peerAuthMiddleware,
  validate(availabilitySchema),
  availabilityController.setAvailability,
);

/**
 * GET /peer/availability/status
 * Returns current availability status.
 */
router.get(
  "/availability/status",
  peerAuthMiddleware,
  availabilityController.getAvailability,
);

export default router;
