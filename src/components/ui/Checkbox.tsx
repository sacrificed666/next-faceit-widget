"use client";

import { Dispatch, useContext } from "react";
import { LanguageContext, SettingsContext } from "@/config/context";
import { SettingKey } from "@/config/manager";
import { CheckIcon, HelpIcon } from "@/components/icons";
import Tooltip from "./Tooltip";

export default function Checkbox({
  text,
  setting,
  state,
  setState,
  experimental,
  helpTitle,
}: {
  text: string;
  setting?: SettingKey;
  state?: boolean;
  setState?: Dispatch<boolean>;
  experimental?: boolean;
  helpTitle?: string;
}) {
  const tl = useContext(LanguageContext);
  const settings = useContext(SettingsContext);
  if (!tl || !settings) return null;

  const isChecked = state || (setting && settings.get(setting));
  const id = setting || "checkbox";

  const handleChange = () => {
    if (state !== undefined && setState) {
      setState(!state);
      return;
    }
    if (setting) {
      settings.set(setting, !(settings.get(setting) as boolean));
    }
  };

  return (
    <label
      htmlFor={id}
      className="flex items-center gap-1.5 cursor-pointer select-none group py-px"
    >
      <input
        type="checkbox"
        id={id}
        name={id}
        checked={!!isChecked}
        onChange={handleChange}
        className="sr-only"
      />
      <div
        className={`flex items-center justify-center size-[15px] min-w-[15px] rounded-[4px] transition-all duration-150 ${
          isChecked
            ? "bg-primary/20 ring-1 ring-primary/50"
            : "bg-white/[0.05] ring-1 ring-white/[0.07] group-hover:ring-white/[0.12]"
        }`}
      >
        <CheckIcon
          className={`w-2.5 h-2.5 !mr-0 transition-all duration-150 ${
            isChecked ? "opacity-100 text-primary" : "opacity-0"
          }`}
        />
      </div>
      <span className="text-[13px] text-text-muted group-hover:text-text transition-colors leading-tight">
        {text}
        {experimental && (
          <span
            className="text-primary text-[9px] bg-primary/10 px-1 py-px rounded ml-1 align-middle"
            title={tl("generator.experimental.help")}
          >
            {tl("generator.experimental")}
          </span>
        )}
      </span>
      {helpTitle && (
        <span className="text-text-dim">
          <Tooltip content={<span>{helpTitle}</span>}>
            <HelpIcon />
          </Tooltip>
        </span>
      )}
    </label>
  );
}
