"use client";

import { useContext } from "react";
import { SettingKey } from "@/config/manager";
import { LanguageContext, SettingsContext } from "@/config/context";
import Tooltip from "./Tooltip";
import { HelpIcon } from "@/components/icons";

export default function ColorPicker({
  text,
  setting,
  helpImage,
}: {
  text: string;
  setting: SettingKey;
  helpImage?: string;
}) {
  const tl = useContext(LanguageContext);
  const settings = useContext(SettingsContext);
  if (!tl || !settings) return null;

  return (
    <div className="flex justify-between items-center py-0.5">
      <label htmlFor={`color-${setting}`} className="text-[13px] text-text-muted">
        {text}{" "}
        {helpImage && (
          <span className="text-text-dim">
            <Tooltip content={<span>{tl("generator.theme.custom_color_help")}</span>}>
              <HelpIcon />
            </Tooltip>
          </span>
        )}
      </label>
      <input
        id={`color-${setting}`}
        name={`color-${setting}`}
        className="!w-7 !h-4 !p-0 !border-white/[0.08] !m-0 !rounded-md cursor-pointer"
        type="color"
        onChange={(e) => settings.set(setting, e.currentTarget.value.substring(1))}
        value={`#${settings.get(setting)}`}
      />
    </div>
  );
}
