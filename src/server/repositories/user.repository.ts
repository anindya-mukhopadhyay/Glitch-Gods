import { prisma } from "@/lib/prisma";

import type { DatabaseClient } from "./database";

export class UserRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  findActiveById(workspaceId: string, userId: string) {
    return this.db.user.findFirst({
      where: { id: userId, workspaceId, isActive: true },
      select: { id: true, workspaceId: true, role: true, departmentId: true },
    });
  }
}

export const userRepository = new UserRepository();
