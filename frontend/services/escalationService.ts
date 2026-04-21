import { apiClient, ApiClientOptions } from "@/services/apiClient";
import { EscalationRequest, EscalationResponse } from "@/services/types";

/**
 * Internal escalation service — typically called by backend logic,
 * but exposed here for completeness per the API documentation.
 */
export const escalationService = {
    handleEscalation(payload: EscalationRequest, options?: ApiClientOptions) {
        return apiClient.post<EscalationResponse, EscalationRequest>(
            "/internal/escalation/handle",
            payload,
            options,
        );
    },
};
