/**
 * Client-side FACEIT API wrapper.
 * All requests go through Next.js API routes in /api/player/*
 * to keep the FACEIT API key server-side only.
 */

import { FaceitPlayer, V4PlayersResponse, V4StatsResponse, V4RankingResponse } from "@/types";
import { OFFICIAL_COMPETITION_IDS, DEFAULT_STATS_LIMIT } from "@/constants/api";

/** Fetches a player profile by nickname. */
export async function getPlayerProfile(username: string): Promise<V4PlayersResponse | undefined> {
  try {
    const response = await fetch(`/api/player?username=${encodeURIComponent(username)}`);
    if (!response.ok) return undefined;
    return (await response.json()) as V4PlayersResponse;
  } catch (error) {
    console.error("[FACEIT] Failed to fetch player profile:", error);
    return undefined;
  }
}

/**
 * Fetches comprehensive player stats: profile, match history, and ranking.
 *
 * @param playerId - FACEIT player ID (not nickname)
 * @param matchCount - Number of recent matches to include in averages
 * @param startDate - Only count wins/losses from matches after this date
 * @param onlyOfficial - If true, only count wins/losses from official competition matches
 */
export async function getPlayerStats(
  playerId: string,
  matchCount: number,
  startDate: Date,
  onlyOfficial: boolean,
): Promise<FaceitPlayer | undefined> {
  try {
    // Fetch profile by player ID (length > 12 triggers ID lookup in the API route)
    const profileRes = await fetch(`/api/player?username=${playerId}`);
    if (!profileRes.ok) return undefined;
    const profile = (await profileRes.json()) as V4PlayersResponse;

    if (!profile.games.cs2) {
      console.warn("[FACEIT] Player has no CS2 data:", profile.nickname);
      return undefined;
    }

    const { player_id, avatar, nickname: username } = profile;
    const level = profile.games.cs2.skill_level ?? 1;
    const elo = profile.games.cs2.faceit_elo ?? 100;

    // Fetch match stats and ranking in parallel
    const [matchStats, rankingData] = await Promise.all([
      fetchMatchStats(player_id, matchCount, startDate, onlyOfficial),
      fetchRanking(player_id, profile.games.cs2.region),
    ]);

    return {
      id: player_id,
      avatar,
      username,
      level,
      elo,
      ranking: rankingData ?? 999999,
      wins: matchStats.wins,
      losses: matchStats.losses,
      avg: {
        kills: matchStats.kills,
        deaths: matchStats.deaths,
        assists: matchStats.assists,
        hspercent: matchStats.hspercent,
        headshots: matchStats.headshots,
        kd: matchStats.kd,
        krRatio: matchStats.krRatio,
        adr: matchStats.adr,
        mvps: matchStats.mvps,
        tripleKills: matchStats.tripleKills,
        quadroKills: matchStats.quadroKills,
        pentaKills: matchStats.pentaKills,
        damage: matchStats.damage,
        wins: matchStats.avgWins,
        matches: matchStats.matchesProcessed,
      },
      lastMatchId: matchStats.lastMatchId,
    };
  } catch (error) {
    console.error("[FACEIT] Failed to fetch player stats:", error);
    return undefined;
  }
}

/**
 * Fetches and aggregates match statistics for a player.
 * Separates win/loss counting (uses startDate) from stat averaging (uses matchCount).
 */
async function fetchMatchStats(
  playerId: string,
  matchCount: number,
  startDate: Date,
  onlyOfficial: boolean,
) {
  const result = {
    wins: 0,
    losses: 0,
    kills: 0,
    deaths: 0,
    assists: 0,
    kd: 0,
    hspercent: 0,
    headshots: 0,
    krRatio: 0,
    adr: 0,
    mvps: 0,
    tripleKills: 0,
    quadroKills: 0,
    pentaKills: 0,
    damage: 0,
    avgWins: 0,
    matchesProcessed: 0,
    lastMatchId: undefined as string | undefined,
  };

  const response = await fetch(`/api/player/${playerId}/stats?limit=${DEFAULT_STATS_LIMIT}`);
  if (!response.ok) return result;

  const data = (await response.json()) as V4StatsResponse;
  result.matchesProcessed = Math.min(data.items.length, matchCount);

  if (data.items.length > 0) {
    result.lastMatchId = data.items[0].stats["Match Id"] as string;
  }

  let statsCount = 0;
  for (const match of data.items) {
    const isOfficialMatch =
      !onlyOfficial || OFFICIAL_COMPETITION_IDS.includes(match.stats["Competition Id"] as string);

    // Count wins/losses for all matches after startDate (session tracking)
    if (isOfficialMatch) {
      const finishedAt = match.stats["Match Finished At"] as number;
      if (finishedAt >= startDate.getTime()) {
        if (match.stats["Result"] === "1") result.wins++;
        else if (match.stats["Result"] === "0") result.losses++;
      }
    }

    // Aggregate stats only for the first matchCount matches (for averages)
    if (statsCount < matchCount) {
      result.kills += parseInt(match.stats["Kills"] as string) || 0;
      result.deaths += parseInt(match.stats["Deaths"] as string) || 0;
      result.assists += parseInt(match.stats["Assists"] as string) || 0;
      result.kd += parseFloat(match.stats["K/D Ratio"] as string) || 0;
      result.hspercent += parseFloat(match.stats["Headshots %"] as string) || 0;
      result.headshots += parseInt(match.stats["Headshots"] as string) || 0;
      result.krRatio += parseFloat(match.stats["K/R Ratio"] as string) || 0;
      result.adr += parseFloat(match.stats["ADR"] as string) || 0;
      result.mvps += parseInt(match.stats["MVPs"] as string) || 0;
      result.tripleKills += parseInt(match.stats["Triple Kills"] as string) || 0;
      result.quadroKills += parseInt(match.stats["Quadro Kills"] as string) || 0;
      result.pentaKills += parseInt(match.stats["Penta Kills"] as string) || 0;
      result.damage += parseInt(match.stats["Damage"] as string) || 0;
      if (match.stats["Result"] === "1") result.avgWins++;
      statsCount++;
    }
  }

  return result;
}

/** Fetches the player's ranking position in their region. */
async function fetchRanking(playerId: string, region: string): Promise<number | undefined> {
  try {
    const response = await fetch(`/api/player/${playerId}/ranking?region=${region}`);
    if (!response.ok) return undefined;

    const data = (await response.json()) as V4RankingResponse;
    const item = data.items.find((i) => i.player_id === playerId);
    return item?.position;
  } catch {
    return undefined;
  }
}
