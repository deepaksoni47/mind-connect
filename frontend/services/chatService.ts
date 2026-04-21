import { apiClient, ApiClientOptions } from "@/services/apiClient";
import {
  AiChatRequest,
  AiChatResponse,
  ChatDetailResponse,
  ChatMessagesResponse,
  ChatSessionResponse,
  ChatSessionType,
  CrisisResourceResponse,
} from "@/services/types";

export const chatService = {
  // NOTE: Peer chat and AI chat have different initiation flows now.
  // This generic createChat might need to be deprecated or refactored.
  // Keeping it for backward compatibility if backend supports it,
  // but logically strictly specific methods are preferred.
  createChat(type: ChatSessionType, options?: ApiClientOptions) {
    return apiClient.post<ChatSessionResponse, { type: ChatSessionType }>(
      "/chats",
      { type },
      options,
    );
  },

  getChat(chatId: string, options?: ApiClientOptions) {
    return apiClient.get<ChatDetailResponse>(`/chats/${chatId}`, options);
  },

  getUserUpcomingSessions(options?: ApiClientOptions) {
    return apiClient.get<{
      sessions: Array<{
        sessionId: string;
        type: string;
        status: string;
        scheduledAt?: string;
        counselorId?: string;
      }>;
    }>("/chats/my-sessions", options);
  },

  getChatMessages(
    chatId: string,
    limit = 20,
    cursor?: string,
    options?: ApiClientOptions,
  ) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) {
      params.set("cursor", cursor);
    }
    return apiClient.get<ChatMessagesResponse>(
      `/chats/${chatId}/messages?${params.toString()}`,
      options,
    );
  },

  sendMessage(chatId: string, content: string, options?: ApiClientOptions) {
    // Per API documentation: POST /chats/:chatId/messages with { content: "..." }
    return apiClient.post<{ messageId: string }, { content: string }>(
      `/chats/${chatId}/messages`,
      { content },
      options,
    );
  },

  endChat(chatId: string) {
    return apiClient.post<{ status: string }, Record<string, never>>(
      `/chats/${chatId}/end`,
      {},
    );
  },
  sendAiMessage(payload: AiChatRequest, options?: ApiClientOptions) {
    return apiClient.post<AiChatResponse, AiChatRequest>(
      "/chat/ai",
      payload,
      options,
    );
  },
  getCrisisResources(region: string = "US") {
    // API default is US if not provided, but good to be explicit
    const query = `?region=${encodeURIComponent(region)}`;
    return apiClient.get<CrisisResourceResponse>(`/crisis/resources${query}`);
  },
};
