import { Router } from "express";
import { z } from "zod";
import { toolController } from "./tool.controller";
import { authenticate } from "../../middlewares";
import { validate } from "../../middlewares/validate";
import { TOOL_TYPES } from "./tool.model";

const router = Router();

const typeSchema = z.enum(TOOL_TYPES);

/**
 * GET /tools
 * List active stress-relief tools.
 */
router.get("/", authenticate, toolController.listTools);

/**
 * POST /tools/:toolId/start
 * Start a new tool session.
 */
router.post("/:toolId/start", authenticate, toolController.startSession);

/**
 * POST /tools/:toolId/complete
 * Mark the latest session for this tool as completed.
 */
router.post("/:toolId/complete", authenticate, toolController.completeSession);

export default router;
