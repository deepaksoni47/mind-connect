import { apiClient, ApiClientOptions } from "@/services/apiClient";
import {
    PeerLoginRequest,
    PeerLoginResponse,
    PeerAuthMeResponse,
    PeerDashboardResponse,
    PeerActiveChatListResponse,
    TrainingResourcesResponse,
    PeerAvailabilityRequest,
    PeerAvailabilityResponse,
    PeerChatMessagesResponse,
    PeerSessionNotesRequest,
    PeerSessionNotesResponse,
} from "@/services/types";

export const peerDashboardService = {
    // ── Auth ──────────────────────────────────────────────
    login(payload: PeerLoginRequest) {
        return apiClient.post<PeerLoginResponse, PeerLoginRequest>(
            "/peer/auth/login",
            payload,
        );
    },

    getAuthState(options?: ApiClientOptions) {
        return apiClient.get<PeerAuthMeResponse>("/peer/auth/me", options);
    },

    // ── Dashboard ─────────────────────────────────────────
    getDashboard(options?: ApiClientOptions) {
        return apiClient.get<PeerDashboardResponse>("/peer/dashboard", options);
    },

    getActiveChats(options?: ApiClientOptions) {
        return apiClient.get<PeerActiveChatListResponse>(
            "/peer/chats/active",
            options,
        );
    },

    getTrainingResources(options?: ApiClientOptions) {
        return apiClient.get<TrainingResourcesResponse>(
            "/peer/training/resources",
            options,
        );
    },

    // ── Availability ──────────────────────────────────────
    setAvailability(
        payload: PeerAvailabilityRequest,
        options?: ApiClientOptions,
    ) {
        return apiClient.post<PeerAvailabilityResponse, PeerAvailabilityRequest>(
            "/peer/availability",
            payload,
            options,
        );
    },

    getAvailabilityStatus(options?: ApiClientOptions) {
        return apiClient.get<PeerAvailabilityResponse>(
            "/peer/availability/status",
            options,
        );
    },

    // ── Chat Session ──────────────────────────────────────
    getChatMessages(chatId: string, options?: ApiClientOptions) {
        return apiClient.get<PeerChatMessagesResponse>(
            `/peer/chats/${chatId}/messages`,
            options,
        );
    },

    endChat(chatId: string, options?: ApiClientOptions) {
        return apiClient.post<{ success: boolean }, Record<string, never>>(
            `/peer/chats/${chatId}/end`,
            {},
            options,
        );
    },

    saveNotes(
        chatId: string,
        payload: PeerSessionNotesRequest,
        options?: ApiClientOptions,
    ) {
        return apiClient.post<PeerSessionNotesResponse, PeerSessionNotesRequest>(
            `/peer/chats/${chatId}/notes`,
            payload,
            options,
        );
    },
};
