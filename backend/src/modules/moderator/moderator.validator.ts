import {
  ModeratorOutputSchema,
  type ModeratorOutput,
} from "./moderator.schema";

export function parseModeratorOutput(raw: string): ModeratorOutput | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const result = ModeratorOutputSchema.safeParse(parsed);
    if (!result.success) {
      return null;
    }
    return result.data;
  } catch {
    return null;
  }
}
