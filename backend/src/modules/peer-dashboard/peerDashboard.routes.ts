import { Router } from "express";
import { peerAuthMiddleware } from "../peer-auth/peerAuth.middleware";
import { peerDashboardController } from "./peerDashboard.controller";

const router = Router();

/**
 * GET /peer/dashboard
 * Returns peer dashboard summary.
 */
router.get(
  "/dashboard",
  peerAuthMiddleware,
  peerDashboardController.getDashboard,
);

/**
 * GET /peer/chats/active
 * Returns active chat session metadata.
 */
router.get(
  "/chats/active",
  peerAuthMiddleware,
  peerDashboardController.getActiveChats,
);

/**
 * GET /peer/training/resources
 * Returns static training resource metadata.
 */
router.get(
  "/training/resources",
  peerAuthMiddleware,
  peerDashboardController.getTrainingResources,
);

export default router;
