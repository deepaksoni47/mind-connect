import { generateAnonymousToken } from "../utils";
import { UserModel } from "../models";
import { AnonymousAuthResponse } from "../types";

export const authService = {
  createAnonymousSession(): AnonymousAuthResponse {
    const { token, userId, expiresAt } = generateAnonymousToken();
    UserModel.create(userId);
    return { sessionToken: token, role: "anonymous", expiresAt };
  },
};
