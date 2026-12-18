import { NextResponse } from "next/server";

/**
 * Lightweight health-check endpoint for post-deploy smoke tests and uptime probes.
 */
export async function GET() {
  return NextResponse.json(
    { ok: true, service: "lakehouse-architect" },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
