import { NextRequest, NextResponse } from "next/server";
import { FACEIT_API_BASE, FACEIT_HEADERS, logApiError } from "@/lib/faceit-server";
import { DEFAULT_STATS_LIMIT } from "@/constants/api";

/**
 * GET /api/player/:id/stats?limit=100
 * Proxies FACEIT match stats for a given player.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const limit = request.nextUrl.searchParams.get("limit") || String(DEFAULT_STATS_LIMIT);

  try {
    const response = await fetch(
      `${FACEIT_API_BASE}/players/${id}/games/cs2/stats?limit=${limit}`,
      { headers: FACEIT_HEADERS },
    );

    if (!response.ok) {
      logApiError(`/players/${id}/stats`, response.status);
      return NextResponse.json({ error: "Failed to fetch stats" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    logApiError(`/players/${id}/stats`, 500, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
