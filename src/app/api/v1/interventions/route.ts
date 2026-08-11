import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { ACADEMIC_WRITE_ROLES, STAFF_ROLES } from "@/server/auth/roles";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { interventionService } from "@/server/services/intervention.service";
import { createInterventionSchema, interventionListQuerySchema } from "@/server/validation/intervention";

export const runtime = "nodejs";

export const GET = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, STAFF_ROLES);
  const query = interventionListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  return NextResponse.json({ data: await interventionService.listInterventions(context, query) });
});

export const POST = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, ACADEMIC_WRITE_ROLES);
  const input = createInterventionSchema.parse(await parseJson(request));
  return NextResponse.json({ data: await interventionService.createIntervention(context, input) }, { status: 201 });
});
