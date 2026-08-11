import { EnrollmentStatus } from "@prisma/client";
import { z } from "zod";

import { idSchema } from "./common";

export const createStudentSchema = z.object({
  studentNumber: z.string().trim().min(1).max(64),
  givenName: z.string().trim().min(1).max(100),
  familyName: z.string().trim().min(1).max(100),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).default(EnrollmentStatus.ACTIVE),
  departmentId: idSchema.optional(),
  mentorId: idSchema.optional(),
  enrolledAt: z.coerce.date().optional(),
});

export const studentListQuerySchema = z.object({
  departmentId: idSchema.optional(),
  mentorId: idSchema.optional(),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).optional(),
  take: z.coerce.number().int().min(1).max(100).default(25),
  cursor: idSchema.optional(),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type StudentListQuery = z.infer<typeof studentListQuerySchema>;
