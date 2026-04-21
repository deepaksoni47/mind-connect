import { apiClient, ApiClientOptions } from "@/services/apiClient";
import {
  PeerMatchRequest,
  PeerMatchResponse,
  PeerMessageRequest,
  PeerMessageResponse,
} from "@/services/types";

export const peerService = {
  requestMatch(payload: PeerMatchRequest, options?: ApiClientOptions) {
    return apiClient.post<PeerMatchResponse, PeerMatchRequest>(
      "/chat/peer/match",
      payload,
      options,
    );
  },
  sendMessage(payload: PeerMessageRequest, options?: ApiClientOptions) {
    return apiClient.post<PeerMessageResponse, PeerMessageRequest>(
      "/chat/peer/message",
      payload,
      options,
    );
  },
};
