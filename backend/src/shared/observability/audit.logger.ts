import { AuditLogModel } from "./audit.model";
import { logger } from "./logger";

export type AuditEvent = {
  eventType: string;
  entityType: string;
  entityId: string;
  performedBy?: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
};

export async function recordAuditEvent(event: AuditEvent): Promise<void> {
  try {
    await AuditLogModel.create({
      eventType: event.eventType,
      entityType: event.entityType,
      entityId: event.entityId,
      performedBy: event.performedBy,
      metadata: event.metadata,
    });
  } catch (error) {
    logger.error("Audit log write failed", {
      service: "audit",
      correlationId: event.correlationId,
      metadata: {
        eventType: event.eventType,
        entityType: event.entityType,
      },
    });
  }
}
