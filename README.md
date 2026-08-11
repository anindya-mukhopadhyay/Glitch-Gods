# EduPulse

EduPulse is a workspace-isolated student-success backend foundation. The current surface is intentionally API-first; UI implementation is deferred.

## Architecture

`Route Handlers -> Zod validation -> Services -> Repositories -> Prisma -> PostgreSQL`

AI persistence lives in `src/server/ai` and is not invoked by standard student or attendance workflows. AI insights are reviewable records, not automatic actions.

## Local setup

1. Copy `.env.example` to `.env` and set a PostgreSQL or Supabase connection string.
2. Run `npm run db:deploy` to apply committed migrations.
3. Run `npm run db:seed` only when demo data is wanted. It creates only explicitly fictional records.
4. For local route testing only, set `ALLOW_HEADER_AUTH=true` and provide `x-user-id` and `x-workspace-id` headers belonging to an active user. Production rejects these headers until a trusted auth adapter is connected.

## Backend routes

- `GET /api/v1/health`
- `GET|POST /api/v1/students`
- `GET|POST /api/v1/attendance`
- `GET|POST /api/v1/assignments`
- `GET|POST /api/v1/assignment-submissions`
- `GET|POST /api/v1/performance`
- `GET|POST /api/v1/engagement`
- `GET|POST /api/v1/feedback`
- `GET|POST /api/v1/risk-assessments`
- `GET|POST /api/v1/interventions`
- `POST /api/v1/interventions/:id/actions`

The API returns structured errors for validation, authentication, authorization, conflict, not-found, and unexpected failures.
