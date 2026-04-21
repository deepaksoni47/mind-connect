import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

// ──── Shared enums ──────────────────────────────────────────
export const RiskLevel = z.enum(["low", "medium", "high"]);
export type RiskLevel = z.infer<typeof RiskLevel>;

export const BookingStatus = z.enum(["requested", "confirmed", "declined"]);
export type BookingStatus = z.infer<typeof BookingStatus>;

export const PeerMatchStatus = z.enum(["matched", "queued"]);
export type PeerMatchStatus = z.infer<typeof PeerMatchStatus>;

// ──── Auth ──────────────────────────────────────────────────
export const AnonymousAuthResponseSchema = z.object({
  sessionToken: z.string(),
  role: z.literal("anonymous"),
  expiresAt: z.string().datetime(),
});
export type AnonymousAuthResponse = z.infer<typeof AnonymousAuthResponseSchema>;

// ──── AI Chat ───────────────────────────────────────────────
export const AiChatRequestSchema = z.object({
  sessionId: objectIdSchema.optional(),
  message: z.string().min(1).max(5000),
  metadata: z.record(z.string()).optional(),
});
export type AiChatRequest = z.infer<typeof AiChatRequestSchema>;

export const AiChatResponseSchema = z.object({
  sessionId: objectIdSchema,
  reply: z.string(),
  riskLevel: RiskLevel,
  suggestedActions: z.array(z.string()).optional(),
});
export type AiChatResponse = z.infer<typeof AiChatResponseSchema>;

// ──── Peer Chat ─────────────────────────────────────────────
export const PeerMatchRequestSchema = z.object({
  topic: z.string().optional(),
  language: z.string().optional(),
});
export type PeerMatchRequest = z.infer<typeof PeerMatchRequestSchema>;

export const PeerMatchResponseSchema = z.object({
  matchId: z.string().uuid(),
  peerId: z.string().uuid(),
  roomId: z.string().uuid(),
  status: PeerMatchStatus,
});
export type PeerMatchResponse = z.infer<typeof PeerMatchResponseSchema>;

export const PeerMessageRequestSchema = z.object({
  roomId: z.string().uuid(),
  message: z.string().min(1).max(5000),
});
export type PeerMessageRequest = z.infer<typeof PeerMessageRequestSchema>;

export const PeerMessageResponseSchema = z.object({
  messageId: z.string().uuid(),
  timestamp: z.string().datetime(),
});
export type PeerMessageResponse = z.infer<typeof PeerMessageResponseSchema>;

// ──── Counselor Booking ─────────────────────────────────────
export const CounselorBookingRequestSchema = z.object({
  preferredDay: z.string().min(1),
  preferredTime: z.string().min(1),
  concerns: z.string().max(2000).optional(),
});
export type CounselorBookingRequest = z.infer<
  typeof CounselorBookingRequestSchema
>;

export const CounselorBookingResponseSchema = z.object({
  bookingId: z.string().uuid(),
  status: BookingStatus,
});
export type CounselorBookingResponse = z.infer<
  typeof CounselorBookingResponseSchema
>;

// ──── Journal ───────────────────────────────────────────────
export const JournalEntryRequestSchema = z.object({
  encryptedPayload: z.string().min(1),
  iv: z.string().min(1),
  keyId: z.string().min(1),
});
export type JournalEntryRequest = z.infer<typeof JournalEntryRequestSchema>;

export const JournalEntryResponseSchema = z.object({
  entryId: z.string().uuid(),
  createdAt: z.string().datetime(),
});
export type JournalEntryResponse = z.infer<typeof JournalEntryResponseSchema>;

export const JournalEntrySummarySchema = z.object({
  entryId: z.string().uuid(),
  createdAt: z.string().datetime(),
});
export type JournalEntrySummary = z.infer<typeof JournalEntrySummarySchema>;

// ──── Crisis Resources ──────────────────────────────────────
export const CrisisResourceSchema = z.object({
  name: z.string(),
  phone: z.string(),
  url: z.string().url().optional(),
});
export type CrisisResource = z.infer<typeof CrisisResourceSchema>;

export const CrisisResourceResponseSchema = z.object({
  region: z.string(),
  resources: z.array(CrisisResourceSchema),
});
export type CrisisResourceResponse = z.infer<
  typeof CrisisResourceResponseSchema
>;
