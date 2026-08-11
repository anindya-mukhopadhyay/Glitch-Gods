import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { ACADEMIC_WRITE_ROLES } from "@/server/auth/roles";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { interventionService } from "@/server/services/intervention.service";
import { idSchema } from "@/server/validation/common";
import { createInterventionActionSchema } from "@/server/validation/intervention";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRoute(async (routeRequest) => {
    const auth = await getRequestContext(routeRequest);
    requireRole(auth, ACADEMIC_WRITE_ROLES);
    const { id } = await context.params;
    const interventionId = idSchema.parse(id);
    const input = createInterventionActionSchema.parse(await parseJson(routeRequest));
    return NextResponse.json(
      { data: await interventionService.addAction(auth, interventionId, input) },
      { status: 201 },
    );
  })(request);
}
