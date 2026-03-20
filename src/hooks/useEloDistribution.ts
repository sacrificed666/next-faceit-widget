"use client";

/**
 * Maps FACEIT levels (1–10+) to their ELO ranges and accent colors.
 * Levels 11–14 are special challenger tiers (top 1000, #1, #2, #3).
 */

import { useMemo } from "react";
import { ELO_DISTRIBUTION, CHALLENGER_THRESHOLD } from "@/constants/elo";

export type EloDistribution = [number, (string | number)[]];

/**
 * Returns the effective display level and ELO distribution data
 * based on the player's level and ranking.
 *
 * Challenger ranks (top 1000 at level 10) get special visual tiers:
 * - Top 1000: level 11 (diamond icon)
 * - #1: level 12 (gold)
 * - #2: level 13 (silver)
 * - #3: level 14 (bronze)
 */
export function useEloDistribution(
  level: number,
  ranking: number,
  preview: boolean,
): EloDistribution {
  return useMemo(() => {
    if (preview) return [level, ELO_DISTRIBUTION[level - 1]];

    if (level === 10 && ranking <= CHALLENGER_THRESHOLD) {
      if (ranking === 1) return [12, ELO_DISTRIBUTION[11]];
      if (ranking === 2) return [13, ELO_DISTRIBUTION[12]];
      if (ranking === 3) return [14, ELO_DISTRIBUTION[13]];
      return [11, ELO_DISTRIBUTION[10]];
    }

    return [level, ELO_DISTRIBUTION[level - 1]];
  }, [preview, level, ranking]);
}
