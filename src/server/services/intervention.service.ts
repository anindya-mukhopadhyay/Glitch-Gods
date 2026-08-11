import { UserRole } from "@prisma/client";

import { BadRequestError, NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/server/auth/types";
import { InterventionRepository } from "@/server/repositories/intervention.repository";
import { StudentRepository } from "@/server/repositories/student.repository";
import { UserRepository } from "@/server/repositories/user.repository";
import type {
  CreateInterventionActionInput,
  CreateInterventionInput,
  CreateRiskAssessmentInput,
  InterventionListQuery,
  RiskAssessmentListQuery,
} from "@/server/validation/intervention";

import { createAuditService } from "./audit.service";

export class InterventionService {
  listRiskAssessments(context: AuthContext, query: RiskAssessmentListQuery) {
    return new InterventionRepository().listRiskAssessments(context.workspaceId, query);
  }

  async createRiskAssessment(context: AuthContext, input: CreateRiskAssessmentInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const assessment = await new InterventionRepository(tx).createRiskAssessment(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "risk_assessment.created",
        entityType: "RiskAssessment",
        entityId: assessment.id,
        metadata: { studentId: input.studentId, level: input.level, source: assessment.source },
      });
      return assessment;
    });
  }

  listInterventions(context: AuthContext, query: InterventionListQuery) {
    return new InterventionRepository().listInterventions(context.workspaceId, query);
  }

  async createIntervention(context: AuthContext, input: CreateInterventionInput) {
    return prisma.$transaction(async (tx) => {
      const student = await new StudentRepository(tx).findById(context.workspaceId, input.studentId);
      if (!student) throw new NotFoundError("Student");

      const interventions = new InterventionRepository(tx);
      if (input.riskAssessmentId) {
        const assessment = await interventions.findRiskAssessmentById(context.workspaceId, input.riskAssessmentId);
        if (!assessment) throw new NotFoundError("Risk assessment");
        if (assessment.studentId !== input.studentId) {
          throw new BadRequestError("Risk assessment must belong to the intervention student", "RISK_STUDENT_MISMATCH");
        }
      }

      if (input.ownerId) {
        const owner = await new UserRepository(tx).findActiveById(context.workspaceId, input.ownerId);
        if (!owner) throw new NotFoundError("Intervention owner");
        if (owner.role === UserRole.STUDENT) {
          throw new BadRequestError("Students cannot own interventions", "INVALID_INTERVENTION_OWNER");
        }
      }

      const intervention = await interventions.createIntervention(context.workspaceId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "intervention.created",
        entityType: "Intervention",
        entityId: intervention.id,
        metadata: { studentId: input.studentId, riskAssessmentId: input.riskAssessmentId, ownerId: input.ownerId },
      });
      return intervention;
    });
  }

  async addAction(context: AuthContext, interventionId: string, input: CreateInterventionActionInput) {
    return prisma.$transaction(async (tx) => {
      const interventions = new InterventionRepository(tx);
      const intervention = await interventions.findInterventionById(context.workspaceId, interventionId);
      if (!intervention) throw new NotFoundError("Intervention");

      const action = await interventions.createAction(context.workspaceId, interventionId, context.userId, input);
      await createAuditService(tx).record({
        workspaceId: context.workspaceId,
        actorId: context.userId,
        requestId: context.requestId,
        action: "intervention_action.created",
        entityType: "InterventionAction",
        entityId: action.id,
        metadata: { interventionId, type: input.type },
      });
      return action;
    });
  }
}

export const interventionService = new InterventionService();
