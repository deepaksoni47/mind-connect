import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { UserSessionModel } from "../identity/session.model";
import { UserModel } from "../identity/identity.model";
import { PeerProfileModel } from "./peerProfile.model";
import { extractSessionToken } from "../identity/auth.middleware";

export type PeerAuthContext = {
  userId: string;
  peerProfileId: string;
};

declare global {
  namespace Express {
    interface Request {
      peer?: PeerAuthContext;
    }
  }
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function peerAuthMiddleware(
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
    role: "peer",
    expiresAt: { $gt: now },
  }).exec();

  if (!session) {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  const user = await UserModel.findById(session.userId).exec();
  if (!user || !user.isActive || user.role !== "peer") {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  const peerProfile = await PeerProfileModel.findOne({
    userId: user._id,
  }).exec();

  if (!peerProfile || !peerProfile.trainingVerified) {
    res.status(401).json({ authenticated: false, message: "Access denied" });
    return;
  }

  req.peer = {
    userId: user._id.toString(),
    peerProfileId: peerProfile._id.toString(),
  };

  next();
}
