import { Router } from "express";
import { z } from "zod";
import { peerAuthMiddleware } from "../peer-auth/peerAuth.middleware";
import { validate } from "../../middlewares/validate";
import { sessionEndController } from "./sessionEnd.controller";

const router = Router();

const notesSchema = z.object({
  notes: z.string().min(1).max(4000),
});

/**
 * POST /peer/chats/:chatId/end
 * End a peer chat session.
 */
router.post(
  "/chats/:chatId/end",
  peerAuthMiddleware,
  sessionEndController.endSession,
);

/**
 * POST /peer/chats/:chatId/notes
 * Store peer session notes after a chat ends.
 */
router.post(
  "/chats/:chatId/notes",
  peerAuthMiddleware,
  validate(notesSchema),
  sessionEndController.saveNotes,
);

export default router;
