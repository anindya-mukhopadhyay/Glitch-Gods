import { prisma } from "@/lib/prisma";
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

import type { DatabaseClient } from "./database";

export class AcademicRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  findAssignmentById(workspaceId: string, assignmentId: string) {
    return this.db.assignment.findFirst({ where: { id: assignmentId, workspaceId } });
  }

  listAssignments(workspaceId: string, query: AssignmentListQuery) {
    return this.db.assignment.findMany({
      where: { workspaceId, departmentId: query.departmentId, status: query.status },
      include: { department: { select: { id: true, name: true, code: true } } },
      orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
      take: query.take,
    });
  }

  createAssignment(workspaceId: string, createdById: string, input: CreateAssignmentInput) {
    return this.db.assignment.create({ data: { workspaceId, createdById, ...input } });
  }

  listSubmissions(workspaceId: string, query: SubmissionListQuery) {
    return this.db.assignmentSubmission.findMany({
      where: {
        workspaceId,
        assignmentId: query.assignmentId,
        studentId: query.studentId,
        status: query.status,
      },
      include: {
        assignment: { select: { id: true, title: true, dueAt: true } },
        student: { select: { id: true, studentNumber: true, givenName: true, familyName: true } },
      },
      orderBy: [{ updatedAt: "desc" }],
      take: query.take,
    });
  }

  upsertSubmission(
    workspaceId: string,
    recordedById: string,
    dueAtSnapshot: Date | null,
    input: RecordSubmissionInput,
  ) {
    const data = {
      status: input.status,
      submittedAt: input.submittedAt,
      note: input.note,
      recordedById,
      dueAtSnapshot,
    };

    return this.db.assignmentSubmission.upsert({
      where: {
        workspaceId_assignmentId_studentId: {
          workspaceId,
          assignmentId: input.assignmentId,
          studentId: input.studentId,
        },
      },
      create: { workspaceId, assignmentId: input.assignmentId, studentId: input.studentId, ...data },
      update: data,
    });
  }

  listPerformance(workspaceId: string, query: PerformanceListQuery) {
    return this.db.performance.findMany({
      where: { workspaceId, studentId: query.studentId, assignmentId: query.assignmentId },
      include: { assignment: { select: { id: true, title: true } } },
      orderBy: [{ recordedAt: "desc" }],
      take: query.take,
    });
  }

  createPerformance(workspaceId: string, recordedById: string, input: CreatePerformanceInput) {
    return this.db.performance.create({ data: { workspaceId, recordedById, ...input } });
  }

  listEngagement(workspaceId: string, query: EngagementListQuery) {
    return this.db.engagement.findMany({
      where: { workspaceId, studentId: query.studentId, type: query.type },
      orderBy: [{ observedAt: "desc" }],
      take: query.take,
    });
  }

  createEngagement(workspaceId: string, recordedById: string, input: CreateEngagementInput) {
    return this.db.engagement.create({ data: { workspaceId, recordedById, ...input } });
  }

  listFeedback(workspaceId: string, query: FeedbackListQuery) {
    return this.db.feedback.findMany({
      where: { workspaceId, studentId: query.studentId, visibility: query.visibility },
      include: { author: { select: { id: true, displayName: true, role: true } } },
      orderBy: [{ createdAt: "desc" }],
      take: query.take,
    });
  }

  createFeedback(workspaceId: string, authorId: string, input: CreateFeedbackInput) {
    return this.db.feedback.create({ data: { workspaceId, authorId, ...input } });
  }
}

export const academicRepository = new AcademicRepository();
