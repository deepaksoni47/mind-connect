import { z } from "zod";

export const ModeratorOutputSchema = z
  .object({
    signals: z.array(z.string()).default([]),
    severity_score: z.number().min(0).max(100),
    confidence: z.number().min(0).max(1),
    explanation: z.string().min(1).max(2000),
  })
  .strict();

export type ModeratorOutput = z.infer<typeof ModeratorOutputSchema>;
