import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { AttendanceListQuery, RecordAttendanceInput } from "@/server/validation/attendance";

import type { DatabaseClient } from "./database";

export class AttendanceRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  list(workspaceId: string, query: AttendanceListQuery) {
    const dateFilter: Prisma.DateTimeFilter = {};
    if (query.from) dateFilter.gte = query.from;
    if (query.to) dateFilter.lte = query.to;

    return this.db.attendance.findMany({
      where: {
        workspaceId,
        studentId: query.studentId,
        attendanceDate: Object.keys(dateFilter).length > 0 ? dateFilter : undefined,
      },
      include: { student: { select: { id: true, studentNumber: true, givenName: true, familyName: true } } },
      orderBy: [{ attendanceDate: "desc" }, { id: "desc" }],
      take: query.take,
    });
  }

  upsert(workspaceId: string, recordedById: string, input: RecordAttendanceInput) {
    const data = {
      status: input.status,
      note: input.note,
      recordedById,
    };

    return this.db.attendance.upsert({
      where: {
        workspaceId_studentId_attendanceDate: {
          workspaceId,
          studentId: input.studentId,
          attendanceDate: input.attendanceDate,
        },
      },
      create: { workspaceId, studentId: input.studentId, attendanceDate: input.attendanceDate, ...data },
      update: data,
    });
  }
}

export const attendanceRepository = new AttendanceRepository();
