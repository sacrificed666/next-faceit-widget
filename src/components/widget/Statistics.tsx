"use client";

import { useContext } from "react";
import { LanguageContext } from "@/config/context";
import { StatisticType } from "@/types";

export default function Statistics({
  stats,
  getStat,
}: {
  stats: StatisticType[];
  getStat: (stat: StatisticType) => string | null;
}) {
  const tl = useContext(LanguageContext);
  if (!tl) return null;

  return (
    <div className="average">
      {stats.map((stat, i) => (
        <div className="stat" key={`${i}-${stat}`}>
          <p>{tl(`widget.${stat.toLowerCase()}`)}</p>
          <p>{getStat(stat) || <span className="skeleton">???</span>}</p>
        </div>
      ))}
    </div>
  );
}
