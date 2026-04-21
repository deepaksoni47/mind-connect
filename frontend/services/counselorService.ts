import { apiClient, ApiClientOptions } from "@/services/apiClient";
import {
  CounselorBookingRequest,
  CounselorBookingResponse,
  CounselorLoginRequest,
  CounselorAuthResponse,
  CounselorDashboardSummary,
  CounselorSessionResponse,
  CounselorEscalationResponse,
  CounselorAvailability,
  CounselorAvailabilityStatus,
  CounselorSessionStartResponse,
  CounselorSessionMessagesResponse,
  CounselorNoteRequest,
  CounselorReportRequest,
  CounselorCrisisTriggerRequest,
} from "@/services/types";

export const counselorService = {
  // Public booking
  requestBooking(payload: CounselorBookingRequest, options?: ApiClientOptions) {
    return apiClient.post<CounselorBookingResponse, CounselorBookingRequest>(
      "/counselor/bookings/request",
      payload,
      options,
    );
  },

  // Auth
  login(payload: CounselorLoginRequest, options?: ApiClientOptions) {
    return apiClient.post<CounselorAuthResponse, CounselorLoginRequest>(
      "/counselor/auth/login",
      payload,
      options,
    );
  },

  getMe(options?: ApiClientOptions) {
    return apiClient.get<CounselorAuthResponse>("/counselor/auth/me", options);
  },

  // Dashboard
  getDashboardSummary(options?: ApiClientOptions) {
    return apiClient.get<CounselorDashboardSummary>(
      "/counselor/dashboard",
      options,
    );
  },

  // Sessions
  getUpcomingSessions(options?: ApiClientOptions) {
    return apiClient.get<CounselorSessionResponse>(
      "/counselor/sessions/upcoming",
      options,
    );
  },

  getSessionMessages(sessionId: string, options?: ApiClientOptions) {
    return apiClient.get<CounselorSessionMessagesResponse>(
      `/counselor/sessions/${sessionId}/messages`,
      options,
    );
  },

  startSession(sessionId: string, options?: ApiClientOptions) {
    return apiClient.post<CounselorSessionStartResponse, {}>(
      `/counselor/sessions/${sessionId}/start`,
      {},
      options,
    );
  },

  endSession(sessionId: string, options?: ApiClientOptions) {
    return apiClient.post<{ ended: boolean }, {}>(
      `/counselor/sessions/${sessionId}/end`,
      {},
      options,
    );
  },

  submitNote(
    sessionId: string,
    payload: CounselorNoteRequest,
    options?: ApiClientOptions,
  ) {
    return apiClient.post<{ saved: boolean }, CounselorNoteRequest>(
      `/counselor/sessions/${sessionId}/notes`,
      payload,
      options,
    );
  },

  submitReport(
    sessionId: string,
    payload: CounselorReportRequest,
    options?: ApiClientOptions,
  ) {
    return apiClient.post<{ submitted: boolean }, CounselorReportRequest>(
      `/counselor/sessions/${sessionId}/report`,
      payload,
      options,
    );
  },

  // Availability
  getAvailability(options?: ApiClientOptions) {
    return apiClient.get<CounselorAvailability>(
      "/counselor/availability",
      options,
    );
  },

  getAvailabilityStatus(options?: ApiClientOptions) {
    return apiClient.get<CounselorAvailabilityStatus>(
      "/counselor/availability/status",
      options,
    );
  },

  setAvailability(
    payload: CounselorAvailability,
    options?: ApiClientOptions,
  ) {
    return apiClient.post<{ saved: boolean }, CounselorAvailability>(
      "/counselor/availability",
      payload,
      options,
    );
  },

  // Escalations
  getEscalations(options?: ApiClientOptions) {
    return apiClient.get<CounselorEscalationResponse>(
      "/counselor/escalations",
      options,
    );
  },

  getPendingEscalations(options?: ApiClientOptions) {
    return apiClient.get<CounselorEscalationResponse>(
      "/counselor/escalations/pending",
      options,
    );
  },

  acceptEscalation(chatId: string, options?: ApiClientOptions) {
    return apiClient.post<{ accepted: boolean; chatId: string }, {}>(
      `/counselor/escalations/${chatId}/accept`,
      {},
      options,
    );
  },

  triggerCrisisTool(
    payload: CounselorCrisisTriggerRequest,
    options?: ApiClientOptions,
  ) {
    return apiClient.post<{ triggered: boolean }, CounselorCrisisTriggerRequest>(
      "/counselor/crisis/trigger",
      payload,
      options,
    );
  },
};
