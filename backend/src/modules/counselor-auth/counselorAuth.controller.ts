import { Request, Response } from "express";
import { counselorAuthService } from "./counselorAuth.service";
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

export const counselorAuthController = {
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as { email: string; password: string };

    const session = await counselorAuthService.login(email, password);
    if (!session) {
      res.status(401).json({ authenticated: false, message: "Access denied" });
      return;
    }

    // Store token in an HTTP-only cookie to reduce XSS exposure.
    setSessionCookie(res, session.token, session.expiresAt);

    res.status(200).json({ authenticated: true, role: session.role });
  },

  async getMe(req: Request, res: Response): Promise<void> {
    if (!req.counselor) {
      res.status(401).json({ authenticated: false, message: "Access denied" });
      return;
    }

    res.status(200).json({
      authenticated: true,
      role: "counselor",
      licenseVerified: true,
    });
  },
};
