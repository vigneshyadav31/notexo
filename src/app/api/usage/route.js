import { NextResponse } from "next/server";
import { getUsageSnapshot } from "@/lib/services/usage";

export const dynamic = "force-dynamic";

/**
 * GET /api/usage — public, cached resource-usage snapshot for the transparency
 * widget. The snapshot itself is cached server-side (5 min) and the response is
 * marked cacheable so this stays cheap even under heavy traffic.
 */
export async function GET() {
  try {
    const snapshot = await getUsageSnapshot();
    return NextResponse.json(
      { success: true, ...snapshot },
      {
        headers: {
          "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/usage error:", err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
