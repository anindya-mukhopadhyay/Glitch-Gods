import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CreateStudentInput, StudentListQuery } from "@/server/validation/student";

import type { DatabaseClient } from "./database";

export class StudentRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  findById(workspaceId: string, studentId: string) {
    return this.db.student.findFirst({
      where: { id: studentId, workspaceId },
      include: { department: true, mentor: { select: { id: true, displayName: true, role: true } } },
    });
  }

  list(workspaceId: string, query: StudentListQuery) {
    const where: Prisma.StudentWhereInput = {
      workspaceId,
      departmentId: query.departmentId,
      mentorId: query.mentorId,
      enrollmentStatus: query.enrollmentStatus,
    };

    return this.db.student.findMany({
      where,
      include: { department: { select: { id: true, name: true, code: true } } },
      orderBy: [{ familyName: "asc" }, { givenName: "asc" }, { id: "asc" }],
      take: query.take,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
  }

  create(workspaceId: string, input: CreateStudentInput) {
    return this.db.student.create({
      data: { workspaceId, ...input },
      include: { department: { select: { id: true, name: true, code: true } } },
    });
  }
}

export const studentRepository = new StudentRepository();
