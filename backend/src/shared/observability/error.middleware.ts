import { Request, Response, NextFunction } from "express";
import { logger } from "./logger";
import { errorResponse } from "../../utils/apiResponse";

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const status = (err as Error & { status?: number }).status ?? 500;
  const correlationId = req.correlationId;

  logger.critical(err.message, {
    service: "http",
    correlationId,
    metadata: {
      status,
      route: req.originalUrl,
    },
  });

  // Placeholder: alerting hook for critical errors.
  res.status(status).json(errorResponse(err.message));
}
