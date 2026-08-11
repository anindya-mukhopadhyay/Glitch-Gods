import { prisma } from "@/lib/prisma";

import type { DatabaseClient } from "./database";

export class DepartmentRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  findById(workspaceId: string, departmentId: string) {
    return this.db.department.findFirst({ where: { id: departmentId, workspaceId } });
  }
}

export const departmentRepository = new DepartmentRepository();
