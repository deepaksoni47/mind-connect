import crypto from "crypto";
import bcrypt from "bcryptjs";
import { UserModel } from "../identity/identity.model";
import { UserSessionModel } from "../identity/session.model";
import { CounselorProfileModel } from "./counselorProfile.model";
import { logger, recordAuditEvent } from "../../shared/observability";

const SESSION_TTL_MS = 10 * 60 * 60 * 1000; // 10h
const TOKEN_BYTES = 32;

export type CounselorAuthSession = {
  token: string;
  expiresAt: Date;
  role: "counselor";
  userId: string;
  counselorProfileId: string;
  licenseVerified: boolean;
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

function logFailedLogin(email: string, reason: string) {
  logger.warn("Counselor login denied", {
    service: "counselor-auth",
    metadata: {
      emailHash: logger.hashValue(email.toLowerCase()),
      reason,
    },
  });
}

export const counselorAuthService = {
  async login(
    email: string,
    password: string,
  ): Promise<CounselorAuthSession | null> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
      role: "counselor",
    }).exec();

    // Strictly deny access without exposing which check failed.
    if (!user || !user.isActive) {
      logFailedLogin(normalizedEmail, "user_inactive_or_missing");
      return null;
    }

    // Password verification (constant-time compare).
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      logFailedLogin(normalizedEmail, "invalid_password");
      return null;
    }

    const profile = await CounselorProfileModel.findOne({
      userId: user._id,
    }).exec();

    // Legal safety gate: deny if license is unverified or account is suspended.
    const licenseVerified =
      profile?.licenseVerified || profile?.isVerified === true;
    const isSuspended =
      profile?.isSuspended === true || profile?.isActive === false;

    if (!profile || !licenseVerified || isSuspended) {
      logFailedLogin(normalizedEmail, "profile_unverified_or_suspended");
      return null;
    }

    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();
    const sessionTokenHash = hashSessionToken(token);

    await UserSessionModel.create({
      sessionToken: sessionTokenHash,
      sessionTokenHash,
      userId: user._id,
      role: "counselor",
      expiresAt,
    });

    await recordAuditEvent({
      eventType: "counselor_login",
      entityType: "user",
      entityId: user._id.toString(),
      performedBy: user._id.toString(),
      metadata: { licenseVerified },
    });

    return {
      token,
      expiresAt,
      role: "counselor",
      userId: user._id.toString(),
      counselorProfileId: profile._id.toString(),
      licenseVerified,
    };
  },
};
