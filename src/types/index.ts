/**
 * FACEIT API response types and shared enums for the widget.
 */

/** Player profile from FACEIT v4 /players endpoint. */
export interface V4PlayersResponse {
  player_id: string;
  avatar: string;
  nickname: string;
  games: {
    cs2?: {
      faceit_elo: number;
      skill_level: number;
      region: string;
    };
  };
}

/** Match stats from FACEIT v4 /players/:id/games/cs2/stats endpoint. */
export interface V4StatsResponse {
  items: {
    stats: Record<string, string | number>;
  }[];
}

/** Ranking data from FACEIT v4 /rankings endpoint. */
export interface V4RankingResponse {
  items: {
    player_id: string;
    position: number;
  }[];
}

/** Aggregated player data used by the widget for display. */
export interface FaceitPlayer {
  id: string;
  username: string;
  avatar?: string;
  level?: number;
  elo?: number;
  wins: number;
  ranking: number;
  losses: number;
  /** Cumulative stats across recent matches (divide by matches for averages). */
  avg: {
    kills: number;
    deaths: number;
    assists: number;
    hspercent: number;
    headshots: number;
    kd: number;
    krRatio: number;
    adr: number;
    mvps: number;
    tripleKills: number;
    quadroKills: number;
    pentaKills: number;
    damage: number;
    wins: number;
    matches: number;
  };
  lastMatchId: string | undefined;
}

/** Available statistic types for the widget's stat slots. */
export enum StatisticType {
  KILLS = "KILLS",
  DEATHS = "DEATHS",
  ASSISTS = "ASSISTS",
  WINRATIO = "WINRATIO",
  HSPERCENT = "HSPERCENT",
  HEADSHOTS = "HEADSHOTS",
  KD = "KD",
  KRRATIO = "KRRATIO",
  ADR = "ADR",
  MVPS = "MVPS",
  TRIPLEKILLS = "TRIPLEKILLS",
  QUADROKILLS = "QUADROKILLS",
  PENTAKILLS = "PENTAKILLS",
  DAMAGE = "DAMAGE",
  RANKING = "RANKING",
}

/** Controls when the ranking badge is shown on the widget. */
export enum ShowRanking {
  DISABLED = 0,
  SHOW = 1,
  ONLY_WHEN_CHALLENGER = 2,
}

/** Widget background image source type. */
export enum BackgroundType {
  NONE = "none",
  AVATAR = "avatar",
}
