import { Router } from "express";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorDashboardController } from "./counselorDashboard.controller";

const router = Router();

/**
 * GET /counselor/dashboard
 * Returns counselor dashboard summary.
 */
router.get(
  "/dashboard",
  counselorAuthMiddleware,
  counselorDashboardController.getDashboard,
);

/**
 * GET /counselor/sessions/upcoming
 * Returns upcoming counselor sessions.
 */
router.get(
  "/sessions/upcoming",
  counselorAuthMiddleware,
  counselorDashboardController.getUpcomingSessions,
);

/**
 * GET /counselor/escalations
 * Returns escalated cases awaiting acceptance.
 */
router.get(
  "/escalations",
  counselorAuthMiddleware,
  counselorDashboardController.getPendingEscalations,
);

/**
 * GET /counselor/availability/status
 * Returns read-only availability configuration state.
 */
router.get(
  "/availability/status",
  counselorAuthMiddleware,
  counselorDashboardController.getAvailabilityStatus,
);

export default router;
