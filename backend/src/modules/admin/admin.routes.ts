import { Router } from "express";
import { z } from "zod";
import { adminController } from "./admin.controller";
import { authenticate, authorizeRoles } from "../../middlewares";
import { validate } from "../../middlewares/validate";

const router = Router();

const decisionSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().min(5).max(500),
});

const peerStatusSchema = z.object({
  isActive: z.boolean(),
  reason: z.string().min(5).max(500),
});

const counselorStatusSchema = z.object({
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  licenseVerified: z.boolean().optional(),
  isSuspended: z.boolean().optional(),
  reason: z.string().min(5).max(500),
});

const deletionSchema = z.object({
  sessionId: z.string().min(1),
  reason: z.string().min(5).max(500),
});

router.use(authenticate, authorizeRoles(["admin"]));

router.get("/moderation/queue", adminController.getModerationQueue);
router.post(
  "/moderation/:postId/decision",
  validate(decisionSchema),
  adminController.decideModeration,
);

router.post(
  "/support/peer/:id/status",
  validate(peerStatusSchema),
  adminController.updatePeerStatus,
);

router.post(
  "/support/counselor/:id/status",
  validate(counselorStatusSchema),
  adminController.updateCounselorStatus,
);

router.post(
  "/compliance/delete",
  validate(deletionSchema),
  adminController.processDeletion,
);

export default router;
