import { Request, Response, NextFunction } from "express";
import { toolService } from "./tool.service";
import { successResponse } from "../../utils/apiResponse";

function resolveSessionOwnerId(req: Request): string {
  if (!req.auth) {
    throw Object.assign(new Error("Not authenticated"), { status: 401 });
  }

  if (req.auth.role === "admin") {
    throw Object.assign(new Error("Admins cannot access tools"), {
      status: 403,
    });
  }

  return req.auth.role === "anonymous"
    ? req.auth.sessionId
    : (req.auth.userId ?? req.auth.sessionId);
}

export const toolController = {
  async listTools(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const type = req.query.type as string | undefined;
      const tools = await toolService.listTools(type as never);
      res.json(successResponse(tools));
    } catch (error) {
      next(error);
    }
  },

  async startSession(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const sessionOwnerId = resolveSessionOwnerId(req);
      const toolId = Array.isArray(req.params.toolId)
        ? req.params.toolId[0]
        : req.params.toolId;
      const session = await toolService.startSession(toolId, sessionOwnerId);
      res.status(201).json(successResponse(session));
    } catch (error) {
      next(error);
    }
  },

  async completeSession(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const sessionOwnerId = resolveSessionOwnerId(req);
      const toolId = Array.isArray(req.params.toolId)
        ? req.params.toolId[0]
        : req.params.toolId;
      const result = await toolService.completeSession(toolId, sessionOwnerId);
      res.json(successResponse(result));
    } catch (error) {
      next(error);
    }
  },
};
