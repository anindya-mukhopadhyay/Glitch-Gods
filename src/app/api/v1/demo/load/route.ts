import { NextResponse } from "next/server";
import { demoDataService } from "@/server/services/demo-data.service";

export async function POST(request: Request) {
  try {
    // In a real application, you would add strict authentication here.
    // For demo purposes, we will allow this endpoint to be called.
    // If you add a secret token, verify it here.

    const result = await demoDataService.loadDemoData();

    return NextResponse.json(
      {
        message: "Demo data successfully loaded.",
        data: result,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error loading demo data:", error);
    return NextResponse.json(
      {
        message: "Failed to load demo data",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
