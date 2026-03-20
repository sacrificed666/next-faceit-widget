"use client";

import { ReactElement, useCallback, useContext } from "react";
import { LanguageContext, SettingsContext } from "@/config/context";
import { ShowRanking } from "@/types";
import { TimelineIcon, ArrowUpIcon, ArrowDownIcon } from "@/components/icons";
import {
  Level1,
  Level2,
  Level3,
  Level4,
  Level5,
  Level6,
  Level7,
  Level8,
  Level9,
  Level10,
  Challenger,
} from "@/components/levels";

const levelIcons = [
  <Level1 key={1} />,
  <Level2 key={2} />,
  <Level3 key={3} />,
  <Level4 key={4} />,
  <Level5 key={5} />,
  <Level6 key={6} />,
  <Level7 key={7} />,
  <Level8 key={8} />,
  <Level9 key={9} />,
  <Level10 key={10} />,
  <Challenger key={11} />,
  <Challenger key={12} />,
  <Challenger key={13} />,
  <Challenger key={14} />,
];

export default function PlayerStats({
  preview,
  username,
  level,
  elo,
  startingElo,
  ranking,
}: {
  preview?: boolean;
  username?: string;
  level: number;
  elo: number;
  startingElo: number;
  ranking: number;
}) {
  const SETTINGS = useContext(SettingsContext);
  const tl = useContext(LanguageContext);

  const getIcon = useCallback(() => {
    if (level === 10 && ranking <= 1000 && !preview) {
      if (ranking === 1) return levelIcons[11];
      else if (ranking === 2) return levelIcons[12];
      else if (ranking === 3) return levelIcons[13];
      return levelIcons[10];
    }
    return levelIcons[level - 1];
  }, [level, ranking, preview]);

  const getEloDiff = useCallback(() => {
    if (!SETTINGS) return;
    let diff = 0;
    if (!preview) {
      diff = elo - startingElo;
    }
    let diffArrow: ReactElement | null = null;
    let diffStyle = "";
    if (diff > 0) {
      diffArrow = <ArrowUpIcon />;
      diffStyle = "gain";
    } else if (diff < 0) {
      diffArrow = <ArrowDownIcon />;
      diffStyle = "loss";
    }
    return (
      <span className={`diff ${diffStyle}`}>
        ({SETTINGS.get("showIcons") ? diffArrow : null}
        {diff >= 0 ? `+${diff}` : String(diff)})
      </span>
    );
  }, [preview, elo, startingElo, SETTINGS]);

  if (!SETTINGS || !tl) return null;

  return (
    <div className="level">
      {getIcon()}
      <div className="elo">
        {SETTINGS.get("showUsername") && (
          <h2 className={elo === 0 ? "skeleton" : ""}>{username || "Player"} </h2>
        )}
        <p
          className={`${SETTINGS.get("showUsername") ? "" : "username-hidden"} ${elo === 0 ? "skeleton" : ""}`}
        >
          {(SETTINGS.get("showRanking") === ShowRanking.SHOW ||
            (SETTINGS.get("showRanking") === ShowRanking.ONLY_WHEN_CHALLENGER &&
              ranking <= 1000 &&
              !preview)) && <span className="ranking">#{ranking || 1337} </span>}
          {SETTINGS.get("showIcons") && <TimelineIcon />}{" "}
          {tl(`widget.elo${!SETTINGS.get("showEloSuffix") ? "_no_suffix" : ""}`, [String(elo)])}{" "}
          {SETTINGS.get("showEloDiff") && getEloDiff()}
        </p>
      </div>
    </div>
  );
}
