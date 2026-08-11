import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AppError, ConflictError, NotFoundError } from "@/lib/errors";

type Handler = (request: Request) => Promise<Response>;

export function withRoute(handler: Handler): Handler {
  return async (request) => {
    try {
      return await handler(request);
    } catch (caughtError: unknown) {
      let error = caughtError;

      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: { code: "VALIDATION_ERROR", message: "Invalid request", details: error.flatten() } },
          { status: 400 },
        );
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        error = new ConflictError("A record with this value already exists");
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        error = new NotFoundError("Record");
      }

      if (error instanceof AppError) {
        return NextResponse.json(
          { error: { code: error.code, message: error.message, details: error.details } },
          { status: error.statusCode },
        );
      }

      console.error("Unhandled route error", error);
      return NextResponse.json(
        { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } },
        { status: 500 },
      );
    }
  };
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError("Request body must be valid JSON", 400, "INVALID_JSON");
  }
}
