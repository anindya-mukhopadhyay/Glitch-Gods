import {
  InterventionActionType,
  InterventionPriority,
  RiskLevel,
} from "@prisma/client";
import { z } from "zod";

import { idSchema } from "./common";

const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(50);
const jsonValueSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(jsonValueSchema), z.record(jsonValueSchema)]),
);

export const createRiskAssessmentSchema = z.object({
  studentId: idSchema,
  level: z.nativeEnum(RiskLevel),
  score: z.coerce.number().int().min(0).max(100).optional(),
  rationale: z.string().trim().min(1).max(5000),
  factors: z.record(jsonValueSchema).optional(),
  assessedAt: z.coerce.date().default(() => new Date()),
});

export const riskAssessmentListQuerySchema = z.object({
  studentId: idSchema.optional(),
  take: pageSizeSchema,
});

export const createInterventionSchema = z.object({
  studentId: idSchema,
  riskAssessmentId: idSchema.optional(),
  ownerId: idSchema.optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  priority: z.nativeEnum(InterventionPriority).default(InterventionPriority.MEDIUM),
  dueAt: z.coerce.date().optional(),
});

export const interventionListQuerySchema = z.object({
  studentId: idSchema.optional(),
  ownerId: idSchema.optional(),
  take: pageSizeSchema,
});

export const createInterventionActionSchema = z.object({
  type: z.nativeEnum(InterventionActionType),
  note: z.string().trim().max(5000).optional(),
  actionAt: z.coerce.date().default(() => new Date()),
});

export type CreateRiskAssessmentInput = z.infer<typeof createRiskAssessmentSchema>;
export type RiskAssessmentListQuery = z.infer<typeof riskAssessmentListQuerySchema>;
export type CreateInterventionInput = z.infer<typeof createInterventionSchema>;
export type InterventionListQuery = z.infer<typeof interventionListQuerySchema>;
export type CreateInterventionActionInput = z.infer<typeof createInterventionActionSchema>;
