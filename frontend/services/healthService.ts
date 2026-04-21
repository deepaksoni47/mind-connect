import { apiClient } from "@/services/apiClient";
import { HealthCheckResponse } from "@/services/types";

export const healthService = {
    check() {
        return apiClient.get<HealthCheckResponse>("/health");
    },
};
