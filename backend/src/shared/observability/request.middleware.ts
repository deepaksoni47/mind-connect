import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { logger } from "./logger";

const CORRELATION_HEADER = "x-correlation-id";

declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
    }
  }
}

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incoming = req.header(CORRELATION_HEADER);
  const correlationId = incoming ?? crypto.randomUUID();
  req.correlationId = correlationId;
  res.setHeader(CORRELATION_HEADER, correlationId);

  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    logger.info("request", {
      service: "http",
      correlationId,
      metadata: {
        method: req.method,
        route: req.originalUrl,
        status: res.statusCode,
        durationMs: Math.round(durationMs),
      },
    });
  });

  next();
}
