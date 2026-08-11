import type { AIInsightStatus, Prisma } from "@prisma/client";

import { NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/server/auth/types";
import { StudentRepository } from "@/server/repositories/student.repository";

import { AIInsightRepository } from "./ai-insight.repository";

export type PersistAIInsightInput = {
  studentId?: string;
  riskAssessmentId?: string;
  insightType: string;
  modelVersion: string;
  summary: string;
  payload?: Prisma.InputJsonValue;
  status?: AIInsightStatus;
};

/** AI output is persisted separately and must be reviewed before driving interventions. */
export class AIInsightService {
  async persist(context: AuthContext, input: PersistAIInsightInput) {
    return prisma.$transaction(async (tx) => {
      if (input.studentId) {
        const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
        if (!student) throw new NotFoundError("Student");
      }

      if (input.riskAssessmentId) {
        const assessment = await tx.riskAssessment.findFirst({
          where: { id: input.riskAssessmentId, workspaceId: context.workspaceId },
          select: { id: true },
        });
        if (!assessment) throw new NotFoundError("Risk assessment");
      }

      return new AIInsightRepository(tx).create({ workspaceId: context.workspaceId, ...input });
    });
  }
}

export const aiInsightService = new AIInsightService();
