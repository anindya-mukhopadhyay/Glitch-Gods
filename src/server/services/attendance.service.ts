import { NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/server/auth/types";
import { AttendanceRepository } from "@/server/repositories/attendance.repository";
import { StudentRepository } from "@/server/repositories/student.repository";
import type { AttendanceListQuery, RecordAttendanceInput } from "@/server/validation/attendance";

import { createAuditService } from "./audit.service";

export class AttendanceService {
  async list(context: AuthContext, query: AttendanceListQuery) {
    return new AttendanceRepository().list(context.workspaceId, query);
  }

  async record(context: AuthContext, input: RecordAttendanceInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const attendance = await new AttendanceRepository(tx).upsert(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        action: "attendance.upserted",
        entityType: "Attendance",
        entityId: attendance.id,
        requestId: context.requestId,
        metadata: {
          studentId: input.studentId,
          attendanceDate: input.attendanceDate.toISOString().slice(0, 10),
          status: input.status,
        },
      });

      return attendance;
    });
  }
}

export const attendanceService = new AttendanceService();
