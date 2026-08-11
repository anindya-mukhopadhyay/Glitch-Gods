-- This migration is additive and can be applied after the initial foundation migration.
CREATE TYPE "AssignmentSubmissionStatus" AS ENUM ('ASSIGNED', 'SUBMITTED', 'LATE', 'EXCUSED', 'MISSING');

CREATE TABLE "AssignmentSubmission" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "recordedById" TEXT,
    "status" "AssignmentSubmissionStatus" NOT NULL DEFAULT 'ASSIGNED',
    "submittedAt" TIMESTAMP(3),
    "dueAtSnapshot" TIMESTAMP(3),
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssignmentSubmission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AssignmentSubmission_workspaceId_assignmentId_studentId_key"
ON "AssignmentSubmission"("workspaceId", "assignmentId", "studentId");

CREATE INDEX "AssignmentSubmission_workspaceId_studentId_status_idx"
ON "AssignmentSubmission"("workspaceId", "studentId", "status");

CREATE INDEX "AssignmentSubmission_workspaceId_assignmentId_status_idx"
ON "AssignmentSubmission"("workspaceId", "assignmentId", "status");

CREATE INDEX "AssignmentSubmission_workspaceId_submittedAt_idx"
ON "AssignmentSubmission"("workspaceId", "submittedAt");

ALTER TABLE "AssignmentSubmission"
ADD CONSTRAINT "AssignmentSubmission_workspaceId_fkey"
FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AssignmentSubmission"
ADD CONSTRAINT "AssignmentSubmission_assignmentId_fkey"
FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AssignmentSubmission"
ADD CONSTRAINT "AssignmentSubmission_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AssignmentSubmission"
ADD CONSTRAINT "AssignmentSubmission_recordedById_fkey"
FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
