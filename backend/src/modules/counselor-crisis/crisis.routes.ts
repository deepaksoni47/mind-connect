import { Router } from "express";
import { z } from "zod";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { crisisController } from "./crisis.controller";
import { validate } from "../../middlewares/validate";

const router = Router();

const triggerSchema = z.object({
  chatId: z.string().min(1),
  actionType: z.enum([
    "resource_push",
    "safety_message",
    "freeze_chat",
    "alert_supervisor",
  ]),
});

/**
 * POST /counselor/crisis/trigger
 * Trigger a counselor-only crisis action.
 */
router.post(
  "/crisis/trigger",
  counselorAuthMiddleware,
  validate(triggerSchema),
  crisisController.trigger,
);

export default router;
