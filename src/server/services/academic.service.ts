import { AssignmentSubmissionStatus } from "@prisma/client";

import { NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/server/auth/types";
import { AcademicRepository } from "@/server/repositories/academic.repository";
import { DepartmentRepository } from "@/server/repositories/department.repository";
import { StudentRepository } from "@/server/repositories/student.repository";
import type {
  AssignmentListQuery,
  CreateAssignmentInput,
  CreateEngagementInput,
  CreateFeedbackInput,
  CreatePerformanceInput,
  EngagementListQuery,
  FeedbackListQuery,
  PerformanceListQuery,
  RecordSubmissionInput,
  SubmissionListQuery,
} from "@/server/validation/academic";

import { createAuditService } from "./audit.service";

export class AcademicService {
  listAssignments(context: AuthContext, query: AssignmentListQuery) {
    return new AcademicRepository().listAssignments(context.workspaceId, query);
  }

  async createAssignment(context: AuthContext, input: CreateAssignmentInput) {
    return prisma.$transaction(async (tx) => {
      if (input.departmentId) {
        const department = await new DepartmentRepository(tx).findById(context.workspaceId, input.departmentId);
        if (!department) throw new NotFoundError("Department");
      }

      const assignment = await new AcademicRepository(tx).createAssignment(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "assignment.created",
        entityType: "Assignment",
        entityId: assignment.id,
        metadata: { departmentId: assignment.departmentId, status: assignment.status },
      });
      return assignment;
    });
  }

  listSubmissions(context: AuthContext, query: SubmissionListQuery) {
    return new AcademicRepository().listSubmissions(context.workspaceId, query);
  }

  async recordSubmission(context: AuthContext, input: RecordSubmissionInput) {
    return prisma.$transaction(async (tx) => {
      const students = new StudentRepository(tx);
      const academic = new AcademicRepository(tx);
      const student = await students.findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const assignment = await academic.findAssignmentById(context.workspaceId, input.assignmentId);
      if (!assignment) throw new NotFoundError("Assignment");

      const status =
        input.status === AssignmentSubmissionStatus.SUBMITTED &&
        input.submittedAt &&
        assignment.dueAt &&
        input.submittedAt > assignment.dueAt
          ? AssignmentSubmissionStatus.LATE
          : input.status;
      const submission = await academic.upsertSubmission(context.workspaceId, context.userId, assignment.dueAt, {
        ...input,
        status,
      });
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "assignment_submission.upserted",
        entityType: "AssignmentSubmission",
        entityId: submission.id,
        metadata: { assignmentId: input.assignmentId, studentId: input.studentId, status },
      });
      return submission;
    });
  }

  listPerformance(context: AuthContext, query: PerformanceListQuery) {
    return new AcademicRepository().listPerformance(context.workspaceId, query);
  }

  async createPerformance(context: AuthContext, input: CreatePerformanceInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");
      if (input.assignmentId) {
        const assignment = await new AcademicRepository(tx).findAssignmentById(context.workspaceId, input.assignmentId);
        if (!assignment) throw new NotFoundError("Assignment");
      }

      const performance = await new AcademicRepository(tx).createPerformance(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "performance.created",
        entityType: "Performance",
        entityId: performance.id,
        metadata: { studentId: input.studentId, assignmentId: input.assignmentId, category: input.category },
      });
      return performance;
    });
  }

  listEngagement(context: AuthContext, query: EngagementListQuery) {
    return new AcademicRepository().listEngagement(context.workspaceId, query);
  }

  async createEngagement(context: AuthContext, input: CreateEngagementInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const engagement = await new AcademicRepository(tx).createEngagement(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "engagement.created",
        entityType: "Engagement",
        entityId: engagement.id,
        metadata: { studentId: input.studentId, type: input.type, score: input.score },
      });
      return engagement;
    });
  }

  listFeedback(context: AuthContext, query: FeedbackListQuery) {
    return new AcademicRepository().listFeedback(context.workspaceId, query);
  }

  async createFeedback(context: AuthContext, input: CreateFeedbackInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const feedback = await new AcademicRepository(tx).createFeedback(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "feedback.created",
        entityType: "Feedback",
        entityId: feedback.id,
        metadata: { studentId: input.studentId, category: input.category, visibility: input.visibility },
      });
      return feedback;
    });
  }
}

export const academicService = new AcademicService();
