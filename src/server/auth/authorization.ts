import type { UserRole } from "@prisma/client";

import { ForbiddenError } from "@/lib/errors";

import type { AuthContext } from "./types";

export function requireRole(context: AuthContext, allowedRoles: readonly UserRole[]): void {
  if (!allowedRoles.includes(context.role)) {
    throw new ForbiddenError();
  }
}
