"use client";

/**
 * React contexts for sharing settings and translation function
 * across the widget and generator component trees.
 */

import { createContext } from "react";
import { SetSettingFunction, SettingKey, Settings, SettingValueType } from "./manager";

/** Provides the translation function (text key -> localized string). */
export const LanguageContext = createContext<((text: string, args?: string[]) => string) | null>(
  null,
);

/** Provides the current settings state with type-safe get/set accessors. */
export const SettingsContext = createContext<{
  settings: Settings;
  get: <K extends SettingKey>(key: K) => SettingValueType<K>;
  set: SetSettingFunction;
} | null>(null);
