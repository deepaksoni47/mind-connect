import { Request, Response, NextFunction } from "express";
import { journalService } from "./journal.service";
import { successResponse } from "../../utils/apiResponse";

function resolveOwnerSessionId(req: Request): string {
  if (!req.auth) {
    throw Object.assign(new Error("Not authenticated"), { status: 401 });
  }

  if (req.auth.role === "admin") {
    throw Object.assign(new Error("Admins cannot access journal content"), {
      status: 403,
    });
  }

  return req.auth.role === "anonymous"
    ? req.auth.sessionId
    : (req.auth.userId ?? req.auth.sessionId);
}

export const journalController = {
  async createEntry(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ownerSessionId = resolveOwnerSessionId(req);
      const entry = await journalService.createEntry(ownerSessionId, req.body);
      res.status(201).json(successResponse(entry, "Journal entry saved"));
    } catch (error) {
      next(error);
    }
  },

  async listEntries(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ownerSessionId = resolveOwnerSessionId(req);
      const entries = await journalService.listEntries(ownerSessionId);
      res.json(successResponse(entries));
    } catch (error) {
      next(error);
    }
  },

  async deleteEntry(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ownerSessionId = resolveOwnerSessionId(req);
      const entryId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      await journalService.deleteEntry(ownerSessionId, entryId);
      res.json(successResponse({ deleted: true }));
    } catch (error) {
      next(error);
    }
  },

  async updateEntry(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ownerSessionId = resolveOwnerSessionId(req);
      const entryId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      const entry = await journalService.updateEntry(
        ownerSessionId,
        entryId,
        req.body,
      );
      res.json(successResponse(entry, "Journal entry updated"));
    } catch (error) {
      next(error);
    }
  },

  async reflectEntry(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ownerSessionId = resolveOwnerSessionId(req);
      const entryId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      const reflection = await journalService.generateReflection(
        ownerSessionId,
        entryId,
      );
      res.json(successResponse({ reflection }));
    } catch (error) {
      next(error);
    }
  },
};
