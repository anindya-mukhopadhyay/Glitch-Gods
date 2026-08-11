import type { Prisma } from "@prisma/client";

import type { DatabaseClient } from "@/server/repositories/database";
import { AuditLogRepository } from "@/server/repositories/audit-log.repository";

export type AuditEvent = {
  workspaceId: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  requestId?: string;
  metadata?: Prisma.InputJsonValue;
};

export class AuditService {
  constructor(private readonly repository: AuditLogRepository) {}

  record(event: AuditEvent) {
    return this.repository.create(event);
  }
}

export function createAuditService(db: DatabaseClient): AuditService {
  return new AuditService(new AuditLogRepository(db));
}
