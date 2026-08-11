import { UserRole } from "@prisma/client";

import { AppError, NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/server/auth/types";
import { DepartmentRepository } from "@/server/repositories/department.repository";
import { StudentRepository } from "@/server/repositories/student.repository";
import { UserRepository } from "@/server/repositories/user.repository";
import type { CreateStudentInput, StudentListQuery } from "@/server/validation/student";

import { createAuditService } from "./audit.service";

export class StudentService {
  async list(context: AuthContext, query: StudentListQuery) {
    return new StudentRepository().list(context.workspaceId, query);
  }

  async create(context: AuthContext, input: CreateStudentInput) {
    return prisma.$transaction(async (tx) => {
      const departmentRepository = new DepartmentRepository(tx);
      const userRepository = new UserRepository(tx);
      const studentRepository = new StudentRepository(tx);

      if (input.departmentId) {
        const department = await departmentRepository.findById(context.workspaceId, input.departmentId);
        if (!department) throw new NotFoundError("Department");
      }

      if (input.mentorId) {
        const mentor = await userRepository.findActiveById(context.workspaceId, input.mentorId);
        if (!mentor) throw new NotFoundError("Mentor");
        if (mentor.role !== UserRole.MENTOR) {
          throw new AppError("Assigned user must have the MENTOR role", 400, "INVALID_MENTOR");
        }
      }

      const student = await studentRepository.create(context.workspaceId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        action: "student.created",
        entityType: "Student",
        entityId: student.id,
        requestId: context.requestId,
        metadata: { departmentId: student.departmentId, enrollmentStatus: student.enrollmentStatus },
      });

      return student;
    });
  }
}

export const studentService = new StudentService();
