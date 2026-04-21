import { apiClient } from "@/services/apiClient";
import { AnonymousAuthResponse, AuthMeResponse, LoginRequest, RegisterRequest, AuthResponse } from "@/services/types";

export const authService = {
  createAnonymousSession() {
    return apiClient.post<AnonymousAuthResponse, Record<string, never>>(
      "/auth/anonymous",
      {},
    );
  },

  signup(data: RegisterRequest) {
    return apiClient.post<AuthResponse, RegisterRequest>("/auth/signup", data);
  },

  login(data: LoginRequest) {
    return apiClient.post<AuthResponse, LoginRequest>("/auth/login", data);
  },

  getMe(token?: string) {
    return apiClient.get<AuthMeResponse>("/auth/me", {
      token,
    });
  },

  logout(token?: string) {
    return apiClient.post<{ loggedOut: boolean }, Record<string, never>>(
      "/auth/logout",
      {},
      { token },
    );
  },
};
