"use client";

import { languages, Language } from "@/i18n";

const FLAG_MAP: Record<string, string> = {
  en: "gb",
  pl: "pl",
  de: "de",
  "pt-br": "br",
  es: "es",
  uk: "ua",
  fr: "fr",
  tr: "tr",
};

export default function LanguageSelect({
  value,
  onChange,
  showDefault,
  defaultLabel,
  id,
  name,
}: {
  value: string | undefined;
  onChange: (lang: Language | undefined) => void;
  showDefault?: boolean;
  defaultLabel?: string;
  id?: string;
  name?: string;
}) {
  return (
    <div className="relative">
      <img
        src={`https://flagcdn.com/20x15/${FLAG_MAP[value ?? "en"] ?? "gb"}.png`}
        alt=""
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-[18px] h-[13px] rounded-[2px] object-cover"
      />
      <select
        id={id}
        name={name}
        value={value ?? "default"}
        onChange={(e) => {
          if (e.target.value === "default") {
            onChange(undefined);
            return;
          }
          const lang = languages.find((l) => l.id === e.target.value) || languages[0];
          onChange(lang);
        }}
        className="!pl-7"
      >
        {showDefault && <option value="default">{defaultLabel ?? "Default"}</option>}
        {languages.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </select>
    </div>
  );
}
