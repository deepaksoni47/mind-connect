import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { UserSessionModel } from "../identity/session.model";
import { UserModel } from "../identity/identity.model";
import { CounselorProfileModel } from "./counselorProfile.model";
import { extractSessionToken } from "../identity/auth.middleware";

export type CounselorAuthContext = {
  userId: string;
  counselorProfileId: string;
};

declare global {
  namespace Express {
    interface Request {
      counselor?: CounselorAuthContext;
    }
  }
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function counselorAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  const sessionTokenHash = hashSessionToken(token);
  const now = new Date();

  const session = await UserSessionModel.findOne({
    sessionTokenHash,
    role: "counselor",
    expiresAt: { $gt: now },
  }).exec();

  if (!session) {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  const user = await UserModel.findById(session.userId).exec();
  if (!user || !user.isActive || user.role !== "counselor") {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  const profile = await CounselorProfileModel.findOne({
    userId: user._id,
  }).exec();

  // Re-check license and suspension on every request (revocation support).
  const licenseVerified =
    profile?.licenseVerified || profile?.isVerified === true;
  const isSuspended =
    profile?.isSuspended === true || profile?.isActive === false;

  if (!profile || !licenseVerified || isSuspended) {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  req.counselor = {
    userId: user._id.toString(),
    counselorProfileId: profile._id.toString(),
  };

  next();
}
