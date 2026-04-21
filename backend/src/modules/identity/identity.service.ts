import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AnonymousSessionModel, UserSessionModel } from "./session.model";
import { UserModel, type UserRole } from "./identity.model";

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const TOKEN_BYTES = 32;

export type AuthSessionResult = {
  token: string;
  expiresAt: Date;
  role: "anonymous" | UserRole;
  userId?: string;
  sessionId: string;
};

export type ResolvedSession = {
  role: "anonymous" | UserRole;
  sessionId: string;
  userId?: string;
  username?: string;
  anonymousId?: string;
  isVerified?: boolean;
  isActive?: boolean;
  expiresAt: Date;
};

function generateSessionToken(): string {
  return crypto.randomBytes(TOKEN_BYTES).toString("hex");
}

function hashSessionToken(token: string): string {
  // Store only a one-way hash to prevent token leakage if the DB is compromised.
  return crypto.createHash("sha256").update(token).digest("hex");
}

function getSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

function generateAnonymousId(): string {
  // Simple unique-ish ID for seekers
  return `user_${crypto.randomBytes(3).toString("hex")}`;
}

export const identityService = {
  async createAnonymousSession(): Promise<AuthSessionResult> {
    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();
    const sessionTokenHash = hashSessionToken(token);

    const session = await AnonymousSessionModel.create({
      sessionToken: sessionTokenHash,
      sessionTokenHash,
      expiresAt,
    });

    return {
      token,
      expiresAt,
      role: "anonymous",
      sessionId: session._id.toString(),
    };
  },

  async signUpForUser(
    username: string,
    password: string,
  ): Promise<AuthSessionResult> {
    const normalizedUsername = username.trim().toLowerCase();

    // Check if username taken
    const existing = await UserModel.findOne({
      username: normalizedUsername,
    }).exec();
    if (existing) {
      throw new Error("Username already taken");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const anonymousId = generateAnonymousId();

    const user = await UserModel.create({
      username: normalizedUsername,
      passwordHash,
      anonymousId,
      role: "user",
      isVerified: true, // Auto-verify seekers since no email required
    });

    // Create session immediately
    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();
    const sessionTokenHash = hashSessionToken(token);

    const session = await UserSessionModel.create({
      sessionToken: sessionTokenHash,
      sessionTokenHash,
      userId: user._id,
      role: "user",
      expiresAt,
    });

    return {
      token,
      expiresAt,
      role: "user",
      userId: user._id.toString(),
      sessionId: session._id.toString(),
    };
  },

  async loginWithPassword(
    username: string,
    password: string,
  ): Promise<AuthSessionResult | null> {
    const normalizedUsername = username.trim().toLowerCase();
    const user = await UserModel.findOne({
      username: normalizedUsername,
    }).exec();

    if (!user || !user.isActive) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return null;
    }

    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();
    const sessionTokenHash = hashSessionToken(token);

    const session = await UserSessionModel.create({
      sessionToken: sessionTokenHash,
      sessionTokenHash,
      userId: user._id,
      role: user.role,
      expiresAt,
    });

    return {
      token,
      expiresAt,
      role: user.role,
      userId: user._id.toString(),
      sessionId: session._id.toString(),
    };
  },

  async logoutSession(token: string): Promise<void> {
    const sessionTokenHash = hashSessionToken(token);
    await Promise.all([
      AnonymousSessionModel.deleteOne({ sessionTokenHash }).exec(),
      UserSessionModel.deleteOne({ sessionTokenHash }).exec(),
    ]);
  },

  async resolveSession(token: string): Promise<ResolvedSession | null> {
    const sessionTokenHash = hashSessionToken(token);
    const now = new Date();

    const anonymousSession = await AnonymousSessionModel.findOne({
      sessionTokenHash,
      expiresAt: { $gt: now },
    }).exec();

    if (anonymousSession) {
      return {
        role: "anonymous",
        sessionId: anonymousSession._id.toString(),
        expiresAt: anonymousSession.expiresAt,
      };
    }

    const userSession = await UserSessionModel.findOne({
      sessionTokenHash,
      expiresAt: { $gt: now },
    }).exec();

    if (!userSession) {
      return null;
    }

    const user = await UserModel.findById(userSession.userId).exec();
    if (!user || !user.isActive) {
      return null;
    }

    return {
      role: user.role,
      sessionId: userSession._id.toString(),
      userId: user._id.toString(),
      username: user.username,
      anonymousId: user.anonymousId,
      isVerified: user.isVerified,
      isActive: user.isActive,
      expiresAt: userSession.expiresAt,
    };
  },
};
