import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middlewares/validate";
import { escalationService } from "./escalation.service";

const router = Router();

const escalationSchema = z.object({
  chatId: z.string().min(1),
  riskLevel: z.number().min(0).max(4),
});

/**
 * POST /internal/escalation/handle
 * Internal-only hook for safety engine risk updates.
 */
router.post("/handle", validate(escalationSchema), async (req, res) => {
  try {
    const { chatId, riskLevel } = req.body as {
      chatId: string;
      riskLevel: number;
    };
    const result = await escalationService.handleRiskUpdate(chatId, riskLevel);
    res.status(200).json({ ok: true, ...result });
  } catch {
    res.status(500).json({ ok: false, message: "Escalation failed" });
  }
});

export default router;
