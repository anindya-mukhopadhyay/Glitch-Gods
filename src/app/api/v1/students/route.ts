import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";

import { withRoute, parseJson } from "@/lib/http";
import { requireRole } from "@/server/auth/authorization";
import { getRequestContext } from "@/server/auth/request-context";
import { studentService } from "@/server/services/student.service";
import { createStudentSchema, studentListQuerySchema } from "@/server/validation/student";

export const runtime = "nodejs";

export const GET = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, [UserRole.ADMIN, UserRole.FACULTY, UserRole.MENTOR]);

  const query = studentListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  const students = await studentService.list(context, query);
  return NextResponse.json({ data: students });
});

export const POST = withRoute(async (request) => {
  const context = await getRequestContext(request);
  requireRole(context, [UserRole.ADMIN, UserRole.FACULTY]);

  const input = createStudentSchema.parse(await parseJson(request));
  const student = await studentService.create(context, input);
  return NextResponse.json({ data: student }, { status: 201 });
});
