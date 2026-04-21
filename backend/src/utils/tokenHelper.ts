import jwt, { type SignOptions } from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config";

export interface TokenPayload {
  userId: string;
  anonymous: boolean;
}

export function generateAnonymousToken(): {
  token: string;
  userId: string;
  expiresAt: string;
} {
  const userId = uuidv4();
  const expiresAt = new Date(
    Date.now() + parseDuration(env.jwtExpiresIn),
  ).toISOString();

  const token = jwt.sign(
    { userId, anonymous: true } satisfies TokenPayload,
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] },
  );

  return { token, userId, expiresAt };
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}

function parseDuration(d: string): number {
  const match = d.match(/^(\d+)\s*(h|m|s|d)$/i);
  if (!match) return 86_400_000; // default 24h
  const n = parseInt(match[1], 10);
  switch (match[2].toLowerCase()) {
    case "s":
      return n * 1_000;
    case "m":
      return n * 60_000;
    case "h":
      return n * 3_600_000;
    case "d":
      return n * 86_400_000;
    default:
      return 86_400_000;
  }
}
