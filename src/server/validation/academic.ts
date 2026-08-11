import {
  AssignmentStatus,
  AssignmentSubmissionStatus,
  EngagementType,
  FeedbackCategory,
  FeedbackVisibility,
  PerformanceCategory,
} from "@prisma/client";
import { z } from "zod";

import { idSchema } from "./common";

const optionalDate = z.coerce.date().optional();
const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(50);

export const createAssignmentSchema = z.object({
  departmentId: idSchema.optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  status: z.nativeEnum(AssignmentStatus).default(AssignmentStatus.DRAFT),
  dueAt: optionalDate,
});

export const assignmentListQuerySchema = z.object({
  departmentId: idSchema.optional(),
  status: z.nativeEnum(AssignmentStatus).optional(),
  take: pageSizeSchema,
});

export const recordSubmissionSchema = z
  .object({
    assignmentId: idSchema,
    studentId: idSchema,
    status: z.nativeEnum(AssignmentSubmissionStatus),
    submittedAt: optionalDate,
    note: z.string().trim().max(1000).optional(),
  })
  .superRefine((value, context) => {
    if (
      (value.status === AssignmentSubmissionStatus.SUBMITTED || value.status === AssignmentSubmissionStatus.LATE) &&
      !value.submittedAt
    ) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["submittedAt"], message: "A submission time is required" });
    }
  });

export const submissionListQuerySchema = z.object({
  assignmentId: idSchema.optional(),
  studentId: idSchema.optional(),
  status: z.nativeEnum(AssignmentSubmissionStatus).optional(),
  take: pageSizeSchema,
});

export const createPerformanceSchema = z
  .object({
    studentId: idSchema,
    assignmentId: idSchema.optional(),
    category: z.nativeEnum(PerformanceCategory),
    score: z.coerce.number().min(0).max(100000),
    maxScore: z.coerce.number().positive().max(100000),
    recordedAt: z.coerce.date().default(() => new Date()),
  })
  .refine((value) => value.score <= value.maxScore, {
    path: ["score"],
    message: "Score cannot exceed maxScore",
  });

export const performanceListQuerySchema = z.object({
  studentId: idSchema.optional(),
  assignmentId: idSchema.optional(),
  take: pageSizeSchema,
});

export const createEngagementSchema = z.object({
  studentId: idSchema,
  type: z.nativeEnum(EngagementType),
  score: z.coerce.number().int().min(0).max(100),
  source: z.string().trim().max(100).optional(),
  observedAt: z.coerce.date().default(() => new Date()),
});

export const engagementListQuerySchema = z.object({
  studentId: idSchema.optional(),
  type: z.nativeEnum(EngagementType).optional(),
  take: pageSizeSchema,
});

export const createFeedbackSchema = z.object({
  studentId: idSchema,
  category: z.nativeEnum(FeedbackCategory),
  visibility: z.nativeEnum(FeedbackVisibility).default(FeedbackVisibility.INTERNAL),
  content: z.string().trim().min(1).max(5000),
});

export const feedbackListQuerySchema = z.object({
  studentId: idSchema.optional(),
  visibility: z.nativeEnum(FeedbackVisibility).optional(),
  take: pageSizeSchema,
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type AssignmentListQuery = z.infer<typeof assignmentListQuerySchema>;
export type RecordSubmissionInput = z.infer<typeof recordSubmissionSchema>;
export type SubmissionListQuery = z.infer<typeof submissionListQuerySchema>;
export type CreatePerformanceInput = z.infer<typeof createPerformanceSchema>;
export type PerformanceListQuery = z.infer<typeof performanceListQuerySchema>;
export type CreateEngagementInput = z.infer<typeof createEngagementSchema>;
export type EngagementListQuery = z.infer<typeof engagementListQuerySchema>;
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type FeedbackListQuery = z.infer<typeof feedbackListQuerySchema>;
