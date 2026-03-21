"use client";

import { useCallback, useContext, useEffect, useState, useMemo, CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { Language, languages, tl } from "@/i18n";
import { StatisticType } from "@/types";
import { LanguageContext, SettingsContext } from "@/config/context";
import { useSettings } from "@/config/manager";
import { fonts } from "@/config/themes";
import WidgetStyles from "./WidgetStyles";
import Statistics from "./Statistics";
import PlayerStats from "./PlayerStats";
import ProgressBar from "./ProgressBar";
import WinLossStats from "./WinLossStats";
import { usePlayerStats } from "../../hooks/usePlayerStats";
import { useEloDistribution } from "../../hooks/useEloDistribution";

export default function Widget({
  preview,
  previewBackground,
  previewUsername,
  previewElo,
  previewLevel,
  previewLanguage,
}: {
  preview: boolean;
  previewBackground?: string;
  previewUsername?: string;
  previewElo?: number;
  previewLevel?: number;
  previewLanguage?: Language;
}) {
  const { settings, getSetting, setSetting, loadSettingsFromQuery } = useSettings(true);
  const overrides = useContext(SettingsContext);
  const searchParams = useSearchParams();

  const SETTINGS = useMemo(() => {
    return overrides || { settings, get: getSetting, set: setSetting };
  }, [overrides, settings, getSetting, setSetting]);

  // Player data from API (only fetched when not in preview mode)
  const playerData = usePlayerStats(preview, SETTINGS.get.bind(SETTINGS));

  const level = preview && previewLevel ? previewLevel : playerData.playerLevel;
  const elo = preview && previewElo ? previewElo : playerData.playerElo;

  const currentEloDistribution = useEloDistribution(level, playerData.ranking, preview);

  const language = useMemo<Language>(() => {
    return (
      languages.find((lang) => lang.id === SETTINGS.get("widgetLanguage")) ||
      previewLanguage ||
      languages[0]
    );
  }, [SETTINGS, previewLanguage]);

  const translate = useCallback(
    (text: string, args?: string[]) => tl(language, text, args),
    [language],
  );

  const stats = useMemo(() => {
    if (!overrides || !preview) {
      const statsQ = searchParams.get("stats");
      if (statsQ) return statsQ.split(",") as StatisticType[];
      return [];
    }
    return [
      overrides.get("statSlot1"),
      overrides.get("statSlot2"),
      overrides.get("statSlot3"),
      overrides.get("statSlot4"),
    ];
  }, [preview, overrides, searchParams]);

  // Load settings from URL query params on mount
  useEffect(() => {
    loadSettingsFromQuery(searchParams);
  }, []);

  // Detect old Chrome versions that need CSS fallbacks
  const [compatibilityMode, setCompatibilityMode] = useState(false);
  useEffect(() => {
    const chromeVersion = window.navigator.userAgent
      .split(" ")
      .find((v) => v.startsWith("Chrome/"));
    if (chromeVersion && parseInt(chromeVersion.split("/")[1].split(".")[0]) < 120) {
      setCompatibilityMode(true);
    }
  }, []);

  // Apply theme classes to <html> element
  useEffect(() => {
    if (preview) return;
    const html = document.documentElement;
    const style = `${SETTINGS.get("style")}-theme`;
    const scheme = `${SETTINGS.get("colorScheme")}-scheme`;

    html.classList.add(style, scheme);
    if (SETTINGS.get("autoWidth")) html.classList.add("auto-width");

    return () => {
      html.classList.remove(style, scheme);
      if (SETTINGS.get("autoWidth")) html.classList.remove("auto-width");
    };
  }, [SETTINGS, preview]);

  // Load custom CSS stylesheet if configured
  useEffect(() => {
    const customCSS = SETTINGS.get("customCSS");
    if (SETTINGS.get("style") !== "custom" || !customCSS) return;

    const link = document.createElement("link");
    link.type = "text/css";
    link.rel = "stylesheet";
    link.href = customCSS;
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [SETTINGS]);

  /** Computes the display value for a given statistic type. */
  const getStat = useCallback(
    (stat: StatisticType) => {
      const {
        kills,
        deaths,
        assists,
        hsPercent,
        headshots,
        kdRatio,
        krRatio,
        adr,
        mvps,
        tripleKills,
        quadroKills,
        pentaKills,
        damage,
        winsPercent,
        avgMatches,
        ranking,
      } = playerData;

      const avg = (val: number) => (avgMatches ? Math.round(val / avgMatches) : 0);
      const avgDec = (val: number, decimals = 2) =>
        avgMatches ? Math.round((val / avgMatches) * 10 ** decimals) / 10 ** decimals : 0;

      switch (stat) {
        case StatisticType.KILLS:
          if (!preview && (!kills || !avgMatches)) return null;
          return `${preview ? 17 : avg(kills)}`;
        case StatisticType.DEATHS:
          if (!preview && (!deaths || !avgMatches)) return null;
          return `${preview ? 14 : avg(deaths)}`;
        case StatisticType.ASSISTS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 5 : avg(assists)}`;
        case StatisticType.HSPERCENT:
          if (!preview && (!hsPercent || !avgMatches)) return null;
          return `${preview ? "50" : avg(hsPercent)}%`;
        case StatisticType.HEADSHOTS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 10 : avg(headshots)}`;
        case StatisticType.KD:
          if (!preview && (!kdRatio || !avgMatches)) return null;
          return `${preview ? "1.20" : avgDec(kdRatio)}`;
        case StatisticType.KRRATIO:
          if (!preview && !avgMatches) return null;
          return `${preview ? "0.80" : avgDec(krRatio)}`;
        case StatisticType.ADR:
          if (!preview && !avgMatches) return null;
          return `${preview ? 80 : avgDec(adr, 1)}`;
        case StatisticType.MVPS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 3 : avgDec(mvps, 1)}`;
        case StatisticType.TRIPLEKILLS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 1 : avgDec(tripleKills, 1)}`;
        case StatisticType.QUADROKILLS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 0.5 : avgDec(quadroKills, 2)}`;
        case StatisticType.PENTAKILLS:
          if (!preview && !avgMatches) return null;
          return `${preview ? 0.1 : avgDec(pentaKills, 2)}`;
        case StatisticType.DAMAGE:
          if (!preview && !avgMatches) return null;
          return `${preview ? 1920 : avg(damage)}`;
        case StatisticType.WINRATIO:
          if (!preview && !winsPercent) return null;
          return `${preview ? "50" : winsPercent}%`;
        case StatisticType.RANKING:
          if (!preview && !ranking) return null;
          return `#${preview ? 999 : ranking}`;
        default:
          return "???";
      }
    },
    [preview, playerData],
  );

  const selectedFont = fonts.find((f) => f.id === SETTINGS.settings.font);

  return (
    <SettingsContext.Provider value={SETTINGS}>
      <LanguageContext.Provider value={translate}>
        <WidgetStyles
          avatar={playerData.avatar}
          previewBackground={preview ? previewBackground : undefined}
        />
        <div
          className={`wrapper${compatibilityMode ? " compatibility" : ""}${SETTINGS.get("showBorder") ? " has-border" : ""}${selectedFont?.id === "arial-pixel" ? " font-pixel" : ""}`}
          style={
            {
              "--faceit-level": `var(--faceit-level-${currentEloDistribution[0]})`,
              fontFamily: selectedFont?.variable,
              fontSize: selectedFont?.sizeScale ? `${selectedFont.sizeScale}em` : undefined,
            } as CSSProperties
          }
        >
          <div
            className={`widget ${SETTINGS.get("backgroundType") !== "none" ? "background-image" : ""}`}
          >
            <div className="player-stats">
              <PlayerStats
                preview={preview}
                username={playerData.username || previewUsername}
                level={level}
                elo={elo}
                startingElo={playerData.startingElo}
                ranking={playerData.ranking}
              />
              <WinLossStats wins={playerData.wins} losses={playerData.losses} />
            </div>
            {SETTINGS.get("showStatistics") && <Statistics stats={stats} getStat={getStat} />}
            {SETTINGS.get("showEloProgressBar") && (
              <ProgressBar
                level={level}
                elo={elo}
                currentEloDistribution={currentEloDistribution}
              />
            )}
          </div>
        </div>
      </LanguageContext.Provider>
    </SettingsContext.Provider>
  );
}
