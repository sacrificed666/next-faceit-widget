"use client";

/**
 * Custom hook that manages player stats fetching, session tracking,
 * and periodic refresh for the widget.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { getPlayerStats } from "@/lib/faceit-client";
import { SettingKey, SettingValueType } from "@/config/manager";
import {
  STORAGE_SESSION_START,
  STORAGE_SESSION_END,
  STORAGE_SESSION_PLAYER_ID,
  STORAGE_SESSION_STARTING_ELO,
  SESSION_DURATION_MS,
} from "@/constants/storage";

interface PlayerStatsState {
  username?: string;
  avatar?: string;
  playerLevel: number;
  playerElo: number;
  startingElo: number;
  wins: number;
  losses: number;
  ranking: number;
  kills: number;
  deaths: number;
  assists: number;
  kdRatio: number;
  hsPercent: number;
  headshots: number;
  krRatio: number;
  adr: number;
  mvps: number;
  tripleKills: number;
  quadroKills: number;
  pentaKills: number;
  damage: number;
  winsPercent: number;
  avgMatches: number;
}

/**
 * Fetches and auto-refreshes player stats based on widget settings.
 * Handles session persistence (starting ELO tracking across page reloads).
 */
export function usePlayerStats(
  preview: boolean,
  getSetting: <K extends SettingKey>(key: K) => SettingValueType<K>,
) {
  const [state, setState] = useState<PlayerStatsState>({
    playerLevel: 1,
    playerElo: 0,
    startingElo: 0,
    wins: 0,
    losses: 0,
    ranking: 0,
    kills: 0,
    deaths: 0,
    assists: 0,
    kdRatio: 0,
    hsPercent: 0,
    headshots: 0,
    krRatio: 0,
    adr: 0,
    mvps: 0,
    tripleKills: 0,
    quadroKills: 0,
    pentaKills: 0,
    damage: 0,
    winsPercent: 0,
    avgMatches: 0,
  });

  const lastMatchIdRef = useRef<string | undefined>(undefined);
  const startingEloRef = useRef(0);

  const fetchStats = useCallback(
    (
      playerId: string,
      startDate: Date,
      saveSession: boolean,
      firstTime?: boolean,
      expired?: boolean,
    ) => {
      getPlayerStats(
        playerId,
        getSetting("averageStatsMatchCount"),
        startDate,
        getSetting("onlyOfficialMatchesCount"),
      ).then((player) => {
        if (!player) return;

        const updates: Partial<PlayerStatsState> = {
          username: player.username,
          avatar: player.avatar,
        };

        if (!player.elo || !player.level) {
          setState((prev) => ({ ...prev, ...updates }));
          return;
        }

        if (saveSession) {
          const sessionEnd = new Date();
          sessionEnd.setTime(sessionEnd.getTime() + SESSION_DURATION_MS);
          localStorage.setItem(STORAGE_SESSION_END, sessionEnd.toString());
        }

        // Handle starting ELO for session diff tracking
        const isStartingEloNotSet = firstTime || startingEloRef.current === 0;
        if (isStartingEloNotSet && saveSession) {
          const savedElo = localStorage.getItem(STORAGE_SESSION_STARTING_ELO);
          if (savedElo && !expired) {
            startingEloRef.current = Number(savedElo);
          } else {
            startingEloRef.current = player.elo;
            localStorage.setItem(STORAGE_SESSION_STARTING_ELO, String(player.elo));
          }
          updates.startingElo = startingEloRef.current;
        } else if (isStartingEloNotSet) {
          startingEloRef.current = player.elo;
          updates.startingElo = player.elo;
        }

        updates.playerElo = player.elo;
        updates.playerLevel = player.level;
        updates.wins = player.wins;
        updates.losses = player.losses;
        updates.kills = player.avg.kills;
        updates.deaths = player.avg.deaths;
        updates.assists = player.avg.assists;
        updates.kdRatio = player.avg.kd;
        updates.hsPercent = player.avg.hspercent;
        updates.headshots = player.avg.headshots;
        updates.krRatio = player.avg.krRatio;
        updates.adr = player.avg.adr;
        updates.mvps = player.avg.mvps;
        updates.tripleKills = player.avg.tripleKills;
        updates.quadroKills = player.avg.quadroKills;
        updates.pentaKills = player.avg.pentaKills;
        updates.damage = player.avg.damage;
        updates.winsPercent = Math.round((player.avg.wins / player.avg.matches) * 100);
        updates.avgMatches = player.avg.matches;

        if (firstTime || lastMatchIdRef.current !== player.lastMatchId) {
          updates.ranking = player.ranking;
        }
        lastMatchIdRef.current = player.lastMatchId;

        setState((prev) => ({ ...prev, ...updates }));
      });
    },
    [getSetting],
  );

  useEffect(() => {
    if (preview) return;

    const playerId = getSetting("playerId") as string;
    if (!playerId) return;

    const saveSession = getSetting("saveSession") as boolean;
    let startDate = new Date();

    // Restore or initialize session
    if (saveSession) {
      const savedStartDate = localStorage.getItem(STORAGE_SESSION_START);
      const savedPlayerId = localStorage.getItem(STORAGE_SESSION_PLAYER_ID);
      const sessionEnd = localStorage.getItem(STORAGE_SESSION_END);

      const sessionExpired =
        !sessionEnd || new Date() > new Date(sessionEnd) || playerId !== savedPlayerId;

      if (sessionExpired) {
        localStorage.setItem(STORAGE_SESSION_START, new Date().toString());
        localStorage.setItem(STORAGE_SESSION_PLAYER_ID, playerId);
        localStorage.removeItem(STORAGE_SESSION_STARTING_ELO);
      } else if (savedStartDate && savedPlayerId === playerId) {
        startDate = new Date(savedStartDate);
      }

      fetchStats(playerId, startDate, saveSession, true, sessionExpired);
    } else {
      fetchStats(playerId, startDate, saveSession, true);
    }

    const refreshMs = 1000 * (getSetting("refreshInterval") as number) || 30000;
    const interval = setInterval(() => fetchStats(playerId, startDate, saveSession), refreshMs);
    return () => clearInterval(interval);
  }, [preview, getSetting, fetchStats]);

  return state;
}
