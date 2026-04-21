import { Request, Response } from "express";
import { identityService } from "./identity.service";
import { errorResponse, successResponse } from "../../utils/apiResponse";
import { extractSessionToken } from "./auth.middleware";
import { env } from "../../config";

const SESSION_COOKIE_NAME = "session_token";

function setSessionCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    expires: expiresAt,
  });
}

export const identityController = {
  async createAnonymousSession(_req: Request, res: Response): Promise<void> {
    const session = await identityService.createAnonymousSession();

    // Store token in an HTTP-only cookie to reduce XSS exposure.
    setSessionCookie(res, session.token, session.expiresAt);

    res.status(201).json({
      sessionToken: session.token,
      role: session.role,
      expiresAt: session.expiresAt.toISOString(),
    });
  },

  async signUp(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    try {
      const session = await identityService.signUpForUser(username, password);

      setSessionCookie(res, session.token, session.expiresAt);

      res.status(201).json({
        sessionToken: session.token,
        role: session.role,
        expiresAt: session.expiresAt.toISOString(),
      });
    } catch (error: any) {
      res.status(400).json(errorResponse(error.message || "Signup failed"));
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body as {
      username: string;
      password: string;
    };
    const session = await identityService.loginWithPassword(username, password);

    if (!session) {
      res.status(401).json(errorResponse("Invalid credentials"));
      return;
    }

    setSessionCookie(res, session.token, session.expiresAt);

    res.status(200).json({
      sessionToken: session.token,
      role: session.role,
      expiresAt: session.expiresAt.toISOString(),
    });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const token = extractSessionToken(req);

    if (token) {
      await identityService.logoutSession(token);
    }

    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: "lax",
    });

  },

  async getMe(req: Request, res: Response): Promise<void> {
    if (!req.auth) {
      res.status(401).json(errorResponse("Not authenticated"));
      return;
    }

    res.status(200).json({
      authenticated: true,
      role: req.auth.role,
      username: req.auth.username,
      anonymousId: req.auth.anonymousId,
    });
  },
};
