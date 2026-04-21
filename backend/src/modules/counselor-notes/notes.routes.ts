import { Router } from "express";
import { z } from "zod";
import { counselorAuthMiddleware } from "../counselor-auth/counselorAuth.middleware";
import { counselorNotesController } from "./notes.controller";
import { validate } from "../../middlewares/validate";

const router = Router();

const noteSchema = z.object({
  content: z.string().min(1).max(8000),
});

const reportSchema = z.object({
  summary: z.string().min(1).max(12000),
  riskAssessment: z.enum(["low", "medium", "high"]),
  followUpRecommended: z.boolean(),
});

/**
 * POST /counselor/sessions/:sessionId/notes
 * Append counselor session notes.
 */
router.post(
  "/sessions/:sessionId/notes",
  counselorAuthMiddleware,
  validate(noteSchema),
  counselorNotesController.createNote,
);

/**
 * POST /counselor/sessions/:sessionId/report
 * Submit final post-session report.
 */
router.post(
  "/sessions/:sessionId/report",
  counselorAuthMiddleware,
  validate(reportSchema),
  counselorNotesController.createReport,
);

export default router;
