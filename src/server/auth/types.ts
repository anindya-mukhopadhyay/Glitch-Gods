import type { UserRole } from "@prisma/client";

export type AuthContext = {
  userId: string;
  workspaceId: string;
  role: UserRole;
  requestId?: string;
};
