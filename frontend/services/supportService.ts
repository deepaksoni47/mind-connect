import { apiClient } from "@/services/apiClient";

export interface PeerApplicationRequest {
  fullName: string;
  phoneNumber: string;
  motivation: string;
  experience?: string;
}

export const supportService = {
  async submitApplication(data: PeerApplicationRequest, token?: string) {
    return apiClient.post("/support/peer-applications", data, { token });
  },

  async getApplications(token?: string) {
    return apiClient.get<{ applications: any[] }>("/support/peer-applications", { token });
  },

  async reviewApplication(id: string, decision: { status: "approved" | "rejected"; reviewNotes?: string }, token?: string) {
    return apiClient.post(`/support/peer-applications/${id}/review`, decision, { token });
  },
};
