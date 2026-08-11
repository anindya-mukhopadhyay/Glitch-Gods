import { UserRole } from "@prisma/client";

export const STAFF_ROLES = [UserRole.ADMIN, UserRole.FACULTY, UserRole.MENTOR] as const;
export const ACADEMIC_WRITE_ROLES = [UserRole.ADMIN, UserRole.FACULTY, UserRole.MENTOR] as const;
export const ADMIN_FACULTY_ROLES = [UserRole.ADMIN, UserRole.FACULTY] as const;
