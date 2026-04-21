import crypto from "crypto";
import bcrypt from "bcryptjs";
import { env } from "../../config";
import { UserModel } from "../identity/identity.model";
import { UserSessionModel } from "../identity/session.model";
import { PeerProfileModel } from "./peerProfile.model";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12h
const TOKEN_BYTES = 32;

export type PeerAuthSession = {
  token: string;
  expiresAt: Date;
  role: "peer";
  userId: string;
  peerProfileId: string;
  trainingVerified: boolean;
};

function generateSessionToken(): string {
  return crypto.randomBytes(TOKEN_BYTES).toString("hex");
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function getSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

function debugLog(message: string, metadata?: Record<string, unknown>): void {
  if (env.nodeEnv !== "production") {
    if (metadata) {
      console.info(`[peer-auth] ${message}`, metadata);
      return;
    }
    console.info(`[peer-auth] ${message}`);
  }
}

export const peerAuthService = {
  async login(
    email: string,
    password: string,
  ): Promise<PeerAuthSession | null> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
      role: "peer",
    }).exec();

    // Reject if no user or account inactive.
    if (!user || !user.isActive) {
      debugLog("Login rejected: missing user or inactive account", {
        email: normalizedEmail,
        hasUser: Boolean(user),
        isActive: user?.isActive,
      });
      return null;
    }

    // Password verification (constant-time compare).
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      debugLog("Login rejected: invalid password", {
        email: normalizedEmail,
      });
      return null;
    }

    const peerProfile = await PeerProfileModel.findOne({
      userId: user._id,
    }).exec();

    // Block access if training is not verified.
    if (!peerProfile || !peerProfile.trainingVerified) {
      debugLog("Login rejected: training not verified", {
        email: normalizedEmail,
        hasPeerProfile: Boolean(peerProfile),
        trainingVerified: peerProfile?.trainingVerified,
      });
      return null;
    }

    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();
    const sessionTokenHash = hashSessionToken(token);

    await UserSessionModel.create({
      sessionToken: sessionTokenHash,
      sessionTokenHash,
      userId: user._id,
      role: "peer",
      expiresAt,
    });

    return {
      token,
      expiresAt,
      role: "peer",
      userId: user._id.toString(),
      peerProfileId: peerProfile._id.toString(),
      trainingVerified: peerProfile.trainingVerified,
    };
  },
};
