import type { AIInsightStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

import type { DatabaseClient } from "@/server/repositories/database";

export type CreateAIInsightInput = {
  workspaceId: string;
  studentId?: string;
  riskAssessmentId?: string;
  insightType: string;
  modelVersion: string;
  summary: string;
  payload?: Prisma.InputJsonValue;
  status?: AIInsightStatus;
};

export class AIInsightRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  create(input: CreateAIInsightInput) {
    return this.db.aIInsight.create({ data: input });
  }
}
