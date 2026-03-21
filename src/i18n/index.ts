/**
 * i18n translation system.
 * Supports 8 languages with fallback to English for missing keys.
 * Uses {{0}}, {{1}} etc. for parameter interpolation.
 */

import englishTranslation from "./locales/en.json";
import polishTranslation from "./locales/pl.json";
import germanTranslation from "./locales/de.json";
import ptbrTranslation from "./locales/pt-br.json";
import spanishTranslation from "./locales/es.json";
import ukrainianTranslation from "./locales/uk.json";
import frenchTranslation from "./locales/fr.json";
import turkishTranslation from "./locales/tr.json";

export interface Language {
  id: string;
  name: string;
  translations: { [key: string]: string };
}

export const languages: Language[] = [
  { id: "en", name: "English", translations: englishTranslation },
  { id: "uk", name: "Українська", translations: ukrainianTranslation },
  { id: "es", name: "Español", translations: spanishTranslation },
  { id: "pt-br", name: "Português (Brasil)", translations: ptbrTranslation },
  { id: "fr", name: "Français", translations: frenchTranslation },
  { id: "de", name: "Deutsch", translations: germanTranslation },
  { id: "pl", name: "Polski", translations: polishTranslation },
  { id: "tr", name: "Türkçe", translations: turkishTranslation },
];

/** Translates a key using the given language, with optional parameter substitution. */
export function tl(language: Language, text: string, params?: string[]) {
  if (!params) params = [];
  text =
    language.translations[text] ||
    languages.find((language) => language.id === "en")?.translations[text] ||
    text;
  params.forEach((param, index) => {
    text = text.replace(`{{${index}}}`, param);
  });
  return text;
}
