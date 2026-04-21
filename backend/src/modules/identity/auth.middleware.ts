import { Request, Response, NextFunction } from "express";
import { identityService, type ResolvedSession } from "./identity.service";
import { errorResponse } from "../../utils/apiResponse";

const SESSION_COOKIE_NAME = "session_token";

export type AuthContext = ResolvedSession & {
  sessionType: "anonymous" | "user";
};

export type LegacyUserContext = {
  userId: string;
  anonymous: boolean;
};

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
      user?: LegacyUserContext;
    }
  }
}

function getTokenFromHeader(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7).trim();
}

export function extractSessionToken(req: Request): string | null {
  const headerToken = getTokenFromHeader(req);
  if (headerToken) {
    return headerToken;
  }

  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  return null;
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json(errorResponse("Missing session token"));
    return;
  }

  const session = await identityService.resolveSession(token);
  if (!session) {
    res.status(401).json(errorResponse("Invalid or expired session"));
    return;
  }

  req.auth = {
    ...session,
    sessionType: session.role === "anonymous" ? "anonymous" : "user",
  };

  // Preserve the legacy shape used by other controllers.
  req.user = {
    userId: session.userId ?? session.sessionId,
    anonymous: session.role === "anonymous",
  };

  next();
}

export function authorizeRoles(roles: Array<AuthContext["role"]>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json(errorResponse("Not authenticated"));
      return;
    }

    if (!roles.includes(req.auth.role)) {
      res.status(403).json(errorResponse("Insufficient permissions"));
      return;
    }

    next();
  };
}
