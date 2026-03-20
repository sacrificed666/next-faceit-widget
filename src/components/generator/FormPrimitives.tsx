"use client";

import { useContext } from "react";
import { LanguageContext, SettingsContext } from "@/config/context";
import { SettingKey } from "@/config/manager";
import { StatisticType } from "@/types";

export function Section({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`px-3.5 py-2 ${last ? "" : "border-b border-white/[0.04]"}`}>{children}</div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-dim select-none">
      {children}
    </h3>
  );
}

export function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: React.ReactNode;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
      </label>
      {children}
    </div>
  );
}

export function StatSlot({ slot, setting }: { slot: string; setting: SettingKey }) {
  const tl = useContext(LanguageContext);
  const ctx = useContext(SettingsContext);
  if (!tl || !ctx) return null;
  const id = `stat-slot-${slot}`;
  return (
    <Field label={tl("generator.stats.slot", [slot])} htmlFor={id}>
      <select
        id={id}
        name={id}
        value={ctx.get(setting) as StatisticType}
        onChange={(e) => ctx.set(setting, e.target.value as StatisticType)}
      >
        {Object.values(StatisticType).map((v) => (
          <option key={v} value={v}>
            {tl(`stat.${v.toLowerCase()}`)}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mt-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="field-label !mb-0">
          {label}
        </label>
        <span className="text-[10px] text-text-muted tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        name={id}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseFloat(e.currentTarget.value))}
      />
    </div>
  );
}
