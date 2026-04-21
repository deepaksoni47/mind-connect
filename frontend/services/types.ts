export type RiskLevel = "low" | "medium" | "high";

// ─── Auth ────────────────────────────────────────────────
export interface AnonymousAuthResponse {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface AuthMeResponse {
  authenticated: boolean;
  role: "user" | "anonymous" | "peer" | "counselor" | "admin";
  username?: string;
  anonymousId?: string;
}

export interface LoginRequest {
  username: string;
  password?: string;
}

export interface RegisterRequest {
  username: string;
  password?: string;
}

export interface AuthResponse {
  sessionToken: string;
  role: string;
  username?: string;
  anonymousId?: string;
  expiresAt: string;
}

// ─── AI Chat ─────────────────────────────────────────────
export interface AiChatRequest {
  sessionId?: string;
  message: string;
  metadata?: Record<string, string>;
}

export interface AiChatResponse {
  sessionId: string;
  reply: string;
  riskLevel: RiskLevel;
  suggestedActions?: string[];
}

// ─── Chat Session (generic) ─────────────────────────────
export type ChatSessionType = "ai" | "peer" | "counselor";

export interface ChatSessionResponse {
  chatId: string;
  status: "active" | "ended" | "blocked";
}

export interface ChatParticipant {
  id: string;
  role: "user" | "anonymous" | "peer" | "counselor" | "ai";
  displayName?: string;
}

export interface ChatDetailResponse {
  chatId: string;
  type: ChatSessionType;
  status: "active" | "ended" | "blocked";
  participants: ChatParticipant[];
  riskLevel?: number;
  createdAt?: string;
  endedAt?: string;
}

export interface ChatMessage {
  id: string;
  senderType: "user" | "anonymous" | "ai" | "peer" | "counselor";
  content: string;
  createdAt: string;
}

export interface ChatMessagesResponse {
  messages: ChatMessage[];
}

// ─── Peer Chat (user side) ──────────────────────────────
export interface PeerMatchRequest {
  topic?: string;
  language?: string;
}

export interface PeerMatchResponse {
  matchId: string;
  peerId: string;
  roomId: string;
  status: "matched" | "queued";
}

export interface PeerMessageRequest {
  roomId: string;
  message: string;
}

export interface PeerMessageResponse {
  messageId: string;
  timestamp: string;
}

// ─── Peer Auth ───────────────────────────────────────────
export interface PeerLoginRequest {
  email: string;
  password: string;
}

export interface PeerLoginResponse {
  authenticated: boolean;
  role?: string;
  message?: string;
  token?: string;
  expiresAt?: string;
}

export interface PeerAuthMeResponse {
  authenticated: boolean;
  role: string;
  trainingVerified: boolean;
}

// ─── Peer Dashboard ─────────────────────────────────────
export interface PeerDashboardResponse {
  peerId: string;
  currentChats: number;
  maxConcurrentChats: number;
  canReceiveMoreChats: boolean;
}

export interface PeerActiveChat {
  chatId: string;
  startedAt: string;
  type: string;
}

export interface PeerActiveChatListResponse {
  chats: PeerActiveChat[];
}

// ─── Peer Training ──────────────────────────────────────
export interface TrainingResource {
  id: string;
  title: string;
  url: string;
}

export interface TrainingResourcesResponse {
  resources: TrainingResource[];
}

// ─── Peer Availability ──────────────────────────────────
export type PeerAvailabilityStatus = "available" | "busy" | "offline";

export interface PeerAvailabilityRequest {
  status: PeerAvailabilityStatus;
}

export interface PeerAvailabilityResponse {
  status: PeerAvailabilityStatus;
}

// ─── Peer Chat Session (peer side) ──────────────────────
export interface PeerChatMessage {
  id: string;
  senderType: "peer" | "anonymous" | "system";
  content: string;
  createdAt: string;
}

export interface PeerChatMessagesResponse {
  messages: PeerChatMessage[];
}

export interface PeerSessionNotesRequest {
  notes: string;
}

export interface PeerSessionNotesResponse {
  saved: boolean;
}

// ─── Counselor Booking ──────────────────────────────────
export interface CounselorBookingRequest {
  counselorId: string;
  scheduledAt: string; // ISO Date
  durationMinutes: number;
}

export interface CounselorPayment {
  provider: string;
  clientSecret: string;
}

export interface CounselorBookingResponse {
  bookingId: string;
  payment: CounselorPayment;
}

// ─── Journal ────────────────────────────────────────────
export interface JournalEntryRequest {
  encryptedPayload: string;
  iv: string;
  keyId: string;
}

export interface JournalEntryResponse {
  id: string;
  createdAt: string;
}

export interface JournalEntrySummary {
  id: string;
  encryptedPayload: string;
  iv: string;
  keyId: string;
  createdAt: string;
  preview?: string;
  mood?: number | null;
  updatedAt: string;
}

export type CommunityStoryCategory =
  | "Academic stress"
  | "Anxiety"
  | "Addiction"
  | "Relationships"
  | "Career pressure"
  | "Self-esteem";

export interface CommunityStory {
  id: string;
  category: CommunityStoryCategory;
  title: string;
  description: string;
  content: string;
  tags: string[];
  authorUsername: string;
  authorRole?: "anonymous" | "user" | "peer" | "counselor";
  publishedAt?: string;
  createdAt: string;
}

export interface CommunityStoriesResponse {
  items: CommunityStory[];
  page: number;
  limit: number;
  total: number;
}

export interface CreateCommunityStoryRequest {
  category: CommunityStoryCategory;
  title: string;
  description: string;
  content: string;
  tags?: string[];
}

export interface CreateCommunityStoryResponse {
  id: string;
  moderationStatus: "pending" | "approved" | "rejected";
  authorRole?: "anonymous" | "user" | "peer" | "counselor";
}

// ─── Crisis Resources ───────────────────────────────────
export interface CrisisResourceResponse {
  region: string;
  resources: Array<{
    name: string;
    phone: string;
    url?: string;
  }>;
}

export interface CounselorLoginRequest {
  email: string;
  password?: string;
}

export interface CounselorAuthResponse {
  authenticated: boolean;
  role: "counselor";
  licenseVerified?: boolean;
  message?: string;
}

export interface CounselorDashboardSummary {
  upcomingSessions: number;
  pendingEscalations: number;
}

export interface CounselorSession {
  sessionId: string;
  scheduledAt: string; // ISO Date
  status: "scheduled" | "started" | "ended" | "cancelled";
  clientName?: string; // Optional, might be anonymous
}

export interface CounselorSessionResponse {
  sessions: CounselorSession[];
}

export interface CounselorEscalation {
  chatId: string;
  riskLevel: number;
  escalatedAt: string; // ISO Date
}

export interface CounselorEscalationResponse {
  cases: CounselorEscalation[];
}

export interface CounselorAvailability {
  weeklySchedule: Record<string, Array<{ start: string; end: string }>>;
  timezone: string;
}

export interface CounselorAvailabilityStatus {
  configured: boolean;
}

export interface CounselorSessionStartResponse {
  sessionId: string;
  startedAt: string;
}

export interface CounselorSessionMessage {
  messageId: string;
  senderType: "counselor" | "user" | "system";
  content: string;
  createdAt: string;
  flagged: boolean;
}

export interface CounselorSessionMessagesResponse {
  messages: CounselorSessionMessage[];
}

export interface CounselorNoteRequest {
  content: string;
}

export interface CounselorReportRequest {
  summary: string;
  riskAssessment: RiskLevel;
  followUpRecommended: boolean;
}

export interface CounselorCrisisTriggerRequest {
  chatId: string;
  actionType: "resource_push" | "safety_message" | "freeze_chat" | "alert_supervisor";
}

// ─── Health Check ───────────────────────────────────────
export interface HealthCheckResponse {
  status: string;
  uptime: number;
}

// ─── Escalation (Internal) ──────────────────────────────
export interface EscalationRequest {
  chatId: string;
  riskLevel: number;
}

export interface EscalationResponse {
  ok: boolean;
  escalated: boolean;
  locked: boolean;
}

// ─── Socket Event Payloads ──────────────────────────────
export interface ChatOfferPayload {
  chatId: string;
  expiresIn: number;
}

export interface RiskAlertPayload {
  chatId: string;
  level: number;
  message: string;
}

export interface ChatLockedPayload {
  chatId: string;
  reason: string;
}

export interface EscalationEventPayload {
  chatId: string;
  message: string;
}
