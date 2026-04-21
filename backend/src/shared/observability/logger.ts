import crypto from "crypto";
import { env } from "../../config";
import { SystemLogModel } from "./systemlog.model";

export type LogLevel = "info" | "warn" | "error" | "critical";

export type LogContext = {
  service?: string;
  correlationId?: string;
  metadata?: Record<string, unknown>;
};

function hashValue(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function scrubMetadata(metadata?: Record<string, unknown>) {
  if (!metadata) {
    return undefined;
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (value === undefined) {
      continue;
    }

    if (typeof value === "string" && key.endsWith("Id")) {
      sanitized[key] = hashValue(value);
      continue;
    }

    sanitized[key] = value;
  }

  return sanitized;
}

async function persistLog(
  level: LogLevel,
  service: string,
  message: string,
  correlationId?: string,
  metadata?: Record<string, unknown>,
) {
  try {
    await SystemLogModel.create({
      level,
      service,
      message,
      correlationId,
      metadata: scrubMetadata(metadata),
    });
  } catch {
    // Never throw from logging; avoid cascading failures.
  }
}

function writeConsole(level: LogLevel, message: string, meta?: unknown) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(meta !== undefined ? { meta } : {}),
  };

  if (env.nodeEnv === "production") {
    process.stdout.write(JSON.stringify(entry) + "\n");
    return;
  }

  const consoleLevel =
    level === "info" ? "log" : level === "critical" ? "error" : level;
  // eslint-disable-next-line no-console
  console[consoleLevel](
    `[${entry.timestamp}] [${level.toUpperCase()}] ${message}`,
    meta ?? "",
  );
}

function log(level: LogLevel, message: string, context: LogContext = {}) {
  const service = context.service ?? "api";
  const metadata = scrubMetadata(context.metadata);
  writeConsole(level, message, metadata);
  void persistLog(level, service, message, context.correlationId, metadata);
}

export const logger = {
  info: (message: string, context?: LogContext) =>
    log("info", message, context),
  warn: (message: string, context?: LogContext) =>
    log("warn", message, context),
  error: (message: string, context?: LogContext) =>
    log("error", message, context),
  critical: (message: string, context?: LogContext) =>
    log("critical", message, context),
  hashValue,
};
