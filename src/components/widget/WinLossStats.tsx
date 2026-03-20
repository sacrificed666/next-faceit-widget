"use client";

import { useContext } from "react";
import { LanguageContext } from "@/config/context";
import WidgetStatistic from "./WidgetStatistic";

export default function WinLossStats({ wins, losses }: { wins: number; losses: number }) {
  const tl = useContext(LanguageContext);
  if (!tl) return null;

  return (
    <div className="matches">
      <div className="stats">
        <WidgetStatistic color="green" value={String(wins)} text={tl("widget.wins")} />
        <WidgetStatistic color="red" value={String(losses)} text={tl("widget.losses")} />
      </div>
    </div>
  );
}
