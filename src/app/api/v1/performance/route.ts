import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { ACADEMIC_WRITE_ROLES, STAFF_ROLES } from "@/server/auth/roles";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { academicService } from "@/server/services/academic.service";
import { createPerformanceSchema, performanceListQuerySchema } from "@/server/validation/academic";

export const runtime = "nodejs";

export const GET = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, STAFF_ROLES);
  const query = performanceListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  return NextResponse.json({ data: await academicService.listPerformance(context, query) });
});

export const POST = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, ACADEMIC_WRITE_ROLES);
  const input = createPerformanceSchema.parse(await parseJson(request));
  return NextResponse.json({ data: await academicService.createPerformance(context, input) }, { status: 201 });
});
