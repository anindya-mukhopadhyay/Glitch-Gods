import { UnauthorizedError } from "@/lib/errors";
import { userRepository } from "@/server/repositories/user.repository";

import type { AuthContext } from "./types";

/**
 * Replace this development adapter with a trusted server-side session provider.
 * It never accepts identity headers in production.
 */
export async function getRequestContext(request: Request): Promise<AuthContext> {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_HEADER_AUTH !== "true") {
    throw new UnauthorizedError("No production authentication provider has been configured");
  }

  const userId = request.headers.get("x-user-id");
  const workspaceId = request.headers.get("x-workspace-id");

  if (!userId || !workspaceId) {
    throw new UnauthorizedError("Missing development authentication context");
  }

  const user = await userRepository.findActiveById(workspaceId, userId);
  if (!user) {
    throw new UnauthorizedError("The authenticated user is not active in this workspace");
  }

  return {
    userId: user.id,
    workspaceId: user.workspaceId,
    role: user.role,
    requestId: request.headers.get("x-request-id") ?? undefined,
  };
}
