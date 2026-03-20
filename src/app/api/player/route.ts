import { NextRequest, NextResponse } from "next/server";
import { FACEIT_API_BASE, FACEIT_HEADERS, logApiError } from "@/lib/faceit-server";
import { PLAYER_ID_MIN_LENGTH } from "@/constants/api";

/**
 * GET /api/player?username=<nickname|player_id>
 * Proxies FACEIT player lookup. If the identifier is longer than 12 chars,
 * it's treated as a player ID (direct lookup); otherwise as a nickname.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const username = searchParams.get("username");

  if (!username) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  const endpoint =
    username.length > PLAYER_ID_MIN_LENGTH
      ? `${FACEIT_API_BASE}/players/${username}`
      : `${FACEIT_API_BASE}/players?nickname=${username}`;

  try {
    const response = await fetch(endpoint, { headers: FACEIT_HEADERS });

    if (!response.ok) {
      logApiError(`/players (${username})`, response.status);
      return NextResponse.json({ error: "Player not found" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    logApiError(`/players (${username})`, 500, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
