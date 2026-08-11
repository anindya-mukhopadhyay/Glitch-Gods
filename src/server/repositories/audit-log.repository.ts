import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

import type { DatabaseClient } from "./database";

export type CreateAuditLogInput = {
  workspaceId: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  requestId?: string;
  metadata?: Prisma.InputJsonValue;
};

export class AuditLogRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  create(input: CreateAuditLogInput) {
    return this.db.auditLog.create({ data: input });
  }
}

export const auditLogRepository = new AuditLogRepository();
