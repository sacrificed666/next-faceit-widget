import { NextRequest, NextResponse } from "next/server";
import { FACEIT_API_BASE, FACEIT_HEADERS, logApiError } from "@/lib/faceit-server";
import { DEFAULT_REGION } from "@/constants/api";

/**
 * GET /api/player/:id/ranking?region=EU
 * Proxies FACEIT CS2 ranking for a given player in a specific region.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const region = request.nextUrl.searchParams.get("region") || DEFAULT_REGION;

  try {
    const response = await fetch(
      `${FACEIT_API_BASE}/rankings/games/cs2/regions/${region}/players/${id}`,
      { headers: FACEIT_HEADERS },
    );

    if (!response.ok) {
      logApiError(`/rankings/${id} (${region})`, response.status);
      return NextResponse.json({ error: "Failed to fetch ranking" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    logApiError(`/rankings/${id} (${region})`, 500, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
