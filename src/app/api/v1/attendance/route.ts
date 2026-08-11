import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { attendanceService } from "@/server/services/attendance.service";
import { attendanceListQuerySchema, recordAttendanceSchema } from "@/server/validation/attendance";

export const runtime = "nodejs";

export const GET = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, [UserRole.ADMIN, UserRole.FACULTY, UserRole.MENTOR]);

  const query = attendanceListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  const attendance = await attendanceService.list(context, query);
  return NextResponse.json({ data: attendance });
});

export const POST = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, [UserRole.ADMIN, UserRole.FACULTY]);

  const input = recordAttendanceSchema.parse(await parseJson(request));
  const attendance = await attendanceService.record(context, input);
  return NextResponse.json({ data: attendance }, { status: 201 });
});
