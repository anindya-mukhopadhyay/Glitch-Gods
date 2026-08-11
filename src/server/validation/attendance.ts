import { AttendanceStatus } from "@prisma/client";
import { z } from "zod";

import { dateOnlySchema, idSchema } from "./common";

export const recordAttendanceSchema = z.object({
  studentId: idSchema,
  attendanceDate: dateOnlySchema,
  status: z.nativeEnum(AttendanceStatus),
  note: z.string().trim().max(500).optional(),
});

export const attendanceListQuerySchema = z.object({
  studentId: idSchema.optional(),
  from: dateOnlySchema.optional(),
  to: dateOnlySchema.optional(),
  take: z.coerce.number().int().min(1).max(100).default(50),
});

export type RecordAttendanceInput = z.infer<typeof recordAttendanceSchema>;
export type AttendanceListQuery = z.infer<typeof attendanceListQuerySchema>;
