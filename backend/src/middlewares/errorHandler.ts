import { Request, Response, NextFunction } from "express";
import { logger, errorResponse } from "../utils";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error(err.message, { metadata: { stack: err.stack } });
  const status = (err as Error & { status?: number }).status ?? 500;
  res.status(status).json(errorResponse(err.message));
}
