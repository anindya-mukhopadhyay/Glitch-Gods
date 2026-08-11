import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { ADMIN_FACULTY_ROLES, STAFF_ROLES } from "@/server/auth/roles";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { academicService } from "@/server/services/academic.service";
import { assignmentListQuerySchema, createAssignmentSchema } from "@/server/validation/academic";

export const runtime = "nodejs";

export const GET = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, STAFF_ROLES);
  const query = assignmentListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  return NextResponse.json({ data: await academicService.listAssignments(context, query) });
});

export const POST = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, ADMIN_FACULTY_ROLES);
  const input = createAssignmentSchema.parse(await parseJson(request));
  return NextResponse.json({ data: await academicService.createAssignment(context, input) }, { status: 201 });
});
