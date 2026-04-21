import { Request, Response, NextFunction } from "express";
import { adminService } from "./admin.service";
import { complianceService } from "./compliance.service";
import { successResponse } from "../../utils/apiResponse";

function requireAdminId(req: Request): string {
  if (!req.auth?.userId) {
    throw Object.assign(new Error("Admin not authenticated"), { status: 401 });
  }
  return req.auth.userId;
}

export const adminController = {
  async getModerationQueue(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const page = Number.parseInt(String(req.query.page ?? "1"), 10) || 1;
      const limit = Number.parseInt(String(req.query.limit ?? "20"), 10) || 20;
      const data = await adminService.getModerationQueue(page, limit);
      res.json(successResponse(data));
    } catch (error) {
      next(error);
    }
  },

  async decideModeration(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const adminId = requireAdminId(req);
      const postId = Array.isArray(req.params.postId)
        ? req.params.postId[0]
        : req.params.postId;
      const { decision, reason } = req.body as {
        decision: "approved" | "rejected";
        reason: string;
      };
      const post = await adminService.decideModeration(
        adminId,
        postId,
        decision,
        reason,
      );
      res.json(successResponse({ status: post.moderationStatus }));
    } catch (error) {
      next(error);
    }
  },

  async updatePeerStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const adminId = requireAdminId(req);
      const peerId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      const { isActive, reason } = req.body as {
        isActive: boolean;
        reason: string;
      };
      const peer = await adminService.updatePeerStatus(
        adminId,
        peerId,
        isActive,
        reason,
      );
      res.json(
        successResponse({ id: peer._id.toString(), isActive: peer.isActive }),
      );
    } catch (error) {
      next(error);
    }
  },

  async updateCounselorStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const adminId = requireAdminId(req);
      const counselorId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      const { isActive, isVerified, licenseVerified, isSuspended, reason } =
        req.body as {
          isActive?: boolean;
          isVerified?: boolean;
          licenseVerified?: boolean;
          isSuspended?: boolean;
          reason: string;
        };
      const counselor = await adminService.updateCounselorStatus(
        adminId,
        counselorId,
        { isActive, isVerified, licenseVerified, isSuspended },
        reason,
      );
      res.json(
        successResponse({
          id: counselor._id.toString(),
          isActive: counselor.isActive,
          isVerified: counselor.isVerified,
          licenseVerified: counselor.licenseVerified,
          isSuspended: counselor.isSuspended,
        }),
      );
    } catch (error) {
      next(error);
    }
  },

  async processDeletion(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const adminId = requireAdminId(req);
      const { sessionId, reason } = req.body as {
        sessionId: string;
        reason: string;
      };
      const request = await complianceService.processDeletionRequest(
        adminId,
        sessionId,
        reason,
      );
      res.json(successResponse({ status: request.status }));
    } catch (error) {
      next(error);
    }
  },
};
