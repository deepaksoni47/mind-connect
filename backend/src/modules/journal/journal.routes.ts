import { Router } from "express";
import { z } from "zod";
import { journalController } from "./journal.controller";
import { authenticate } from "../../middlewares";
import { validate } from "../../middlewares/validate";

const router = Router();

const createSchema = z.object({
  encryptedPayload: z.string().min(1),
  iv: z.string().min(1),
  keyId: z.string().min(1),
});

/**
 * POST /journal/entries
 * Create a new encrypted journal entry (client-side encrypted).
 */
router.post(
  "/entries",
  authenticate,
  validate(createSchema),
  journalController.createEntry,
);

/**
 * GET /journal/entries
 * Fetch journal entries for the authenticated session.
 */
router.get("/entries", authenticate, journalController.listEntries);

/**
 * PUT /journal/:id
 * Re-encrypt an existing journal entry with a new client-side key.
 */
router.put(
  "/:id",
  authenticate,
  validate(createSchema),
  journalController.updateEntry,
);

/**
 * DELETE /journal/:id
 * Permanently delete a journal entry.
 */
router.delete("/:id", authenticate, journalController.deleteEntry);

/**
 * POST /journal/:id/summary
 * On-demand AI reflection for a single entry.
 */
router.post("/:id/summary", authenticate, journalController.reflectEntry);

export default router;
