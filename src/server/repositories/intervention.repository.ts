import { Prisma, RiskSource } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type {
  CreateInterventionActionInput,
  CreateInterventionInput,
  CreateRiskAssessmentInput,
  InterventionListQuery,
  RiskAssessmentListQuery,
} from "@/server/validation/intervention";

import type { DatabaseClient } from "./database";

export class InterventionRepository {
  constructor(private readonly db: DatabaseClient = prisma) {}

  findRiskAssessmentById(workspaceId: string, riskAssessmentId: string) {
    return this.db.riskAssessment.findFirst({ where: { id: riskAssessmentId, workspaceId } });
  }

  listRiskAssessments(workspaceId: string, query: RiskAssessmentListQuery) {
    return this.db.riskAssessment.findMany({
      where: { workspaceId, studentId: query.studentId },
      orderBy: [{ assessedAt: "desc" }],
      take: query.take,
    });
  }

  createRiskAssessment(workspaceId: string, createdById: string, input: CreateRiskAssessmentInput) {
    const factors = input.factors as Prisma.InputJsonValue | undefined;
    return this.db.riskAssessment.create({
      data: { workspaceId, createdById, source: RiskSource.MANUAL, ...input, factors },
    });
  }

  findInterventionById(workspaceId: string, interventionId: string) {
    return this.db.intervention.findFirst({ where: { id: interventionId, workspaceId } });
  }

  listInterventions(workspaceId: string, query: InterventionListQuery) {
    return this.db.intervention.findMany({
      where: { workspaceId, studentId: query.studentId, ownerId: query.ownerId },
      include: {
        student: { select: { id: true, studentNumber: true, givenName: true, familyName: true } },
        owner: { select: { id: true, displayName: true, role: true } },
      },
      orderBy: [{ priority: "desc" }, { dueAt: "asc" }, { createdAt: "desc" }],
      take: query.take,
    });
  }

  createIntervention(workspaceId: string, openedById: string, input: CreateInterventionInput) {
    return this.db.intervention.create({ data: { workspaceId, openedById, ...input } });
  }

  createAction(
    workspaceId: string,
    interventionId: string,
    actorId: string,
    input: CreateInterventionActionInput,
  ) {
    return this.db.interventionAction.create({
      data: { workspaceId, interventionId, actorId, ...input },
    });
  }
}

export const interventionRepository = new InterventionRepository();
