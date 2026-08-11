import { z } from "zod";

export const idSchema = z.string().cuid();

export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected a date in YYYY-MM-DD format")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));
