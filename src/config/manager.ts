"use client";

/**
 * Type-safe settings manager hook.
 * Handles 62+ configurable widget settings with validation,
 * URL query param loading, and localStorage persistence.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { STORAGE_SETTINGS } from "@/constants/storage";
import { StatisticType, ShowRanking } from "@/types";
import { SETTINGS_DEFINITIONS } from "./definitions";
import { Language } from "@/i18n";

/** Maps setting type strings to their TypeScript value types. */
export type SettingValueTypeMap = {
  string: string;
  string_undefined: string | undefined;
  number: number;
  boolean: boolean;
  statistic_type: StatisticType;
  language: Language;
  ranking_state: ShowRanking;
};

export type SettingKey = keyof typeof SETTINGS_DEFINITIONS;

export type SettingValue =
  | string
  | number
  | boolean
  | StatisticType
  | Language
  | ShowRanking
  | undefined;

export type SettingValueType<K extends SettingKey> =
  (typeof SETTINGS_DEFINITIONS)[K]["type"] extends keyof SettingValueTypeMap
    ? SettingValueTypeMap[(typeof SETTINGS_DEFINITIONS)[K]["type"]]
    : unknown;

export type SetSettingFunction = <K extends SettingKey>(
  key: K,
  value: SettingValueType<K>,
) => boolean;

export type SettingDefinition = {
  type:
    | "string"
    | "string_undefined"
    | "number"
    | "boolean"
    | "statistic_type"
    | "language"
    | "ranking_state";
  min?: number;
  max?: number;
  regex?: RegExp;
  query?: string[];
  requirements?: { setting: string; value: SettingValue }[];
  options?: SettingValue[];
  defaultValue: SettingValue;
  defaultWidgetValue?: SettingValue;
};

export type Settings = { [K in SettingKey]: SettingValueType<K> };

/**
 * @param useWidgetDefaults If true, uses `defaultWidgetValue` instead of `defaultValue`
 */
export function useSettings(useWidgetDefaults?: boolean, loadFromLocalStorage?: boolean) {
  const defaults = useCallback(
    (loadFromLS?: boolean) => {
      let localStorageSettings: Record<string, SettingValue> | undefined;
      if (typeof window !== "undefined") {
        const settingsString = localStorage.getItem(STORAGE_SETTINGS);
        localStorageSettings = settingsString ? JSON.parse(settingsString) : undefined;
      }
      const acc: Record<string, SettingValue> = {};
      (Object.entries(SETTINGS_DEFINITIONS) as [SettingKey, SettingDefinition][]).forEach(
        ([key, val]) => {
          acc[key] = val.defaultValue;
          if (
            useWidgetDefaults &&
            (SETTINGS_DEFINITIONS[key] as { defaultWidgetValue?: SettingValue })
              .defaultWidgetValue !== undefined
          ) {
            acc[key] = val.defaultWidgetValue;
          }
          if (
            loadFromLS &&
            !useWidgetDefaults &&
            localStorageSettings &&
            localStorageSettings[key] !== undefined
          ) {
            acc[key] = localStorageSettings[key];
          }
        },
      );
      return acc as Settings;
    },
    [useWidgetDefaults],
  );

  // Always initialize with pure defaults to match server render,
  // then hydrate from localStorage in useEffect to avoid hydration mismatch.
  const [settings, setSettings] = useState<Settings>(defaults(false));

  useEffect(() => {
    if (loadFromLocalStorage) {
      setSettings(defaults(true));
    }
  }, [loadFromLocalStorage, defaults]);

  function validateSetting<K extends SettingKey>(key: K, value: SettingValueType<K>) {
    const definition: SettingDefinition = SETTINGS_DEFINITIONS[key];
    if (definition.min !== undefined && definition.max !== undefined && typeof value === "number") {
      if (definition.min > value || definition.max < value) {
        return false;
      }
    }

    if (definition.regex && typeof value === "string" && !definition.regex.test(value)) {
      return false;
    }

    if (definition.options && !definition.options.includes(value as SettingValue)) return false;

    return true;
  }

  const setSetting = useCallback(
    <K extends SettingKey>(key: K, value: SettingValueType<K>): boolean => {
      if (!validateSetting(key, value)) return false;
      setSettings((prev) => ({ ...prev, [key]: value }));
      return true;
    },
    [],
  );

  const loadSettingsFromQuery = useCallback((searchParams: URLSearchParams) => {
    const newSettings: { [key: string]: SettingValue } = {};
    (Object.entries(SETTINGS_DEFINITIONS) as [SettingKey, SettingDefinition][]).forEach(
      ([key, definition]) => {
        if (!definition.query || definition.query.length === 0) {
          return;
        }
        definition.query.forEach((query) => {
          const queryVal = searchParams.get(query);
          if (!queryVal) return;
          if (definition.type === "number" || definition.type === "ranking_state") {
            const number =
              definition.type === "ranking_state" ? parseInt(queryVal) : parseFloat(queryVal);
            if (!isNaN(number)) {
              if (!validateSetting(key, number)) return;
              newSettings[key] = number;
            }
          } else if (definition.type === "boolean") {
            if (!validateSetting(key, queryVal === "true")) return;
            newSettings[key] = queryVal === "true";
          } else {
            if (!validateSetting(key, queryVal)) return;
            newSettings[key] = queryVal;
          }
        });
      },
    );
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const saveSettingsToLocalStorage = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    }
  }, [settings]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const getSetting = useCallback(<K extends SettingKey>(key: K | string): SettingValueType<K> => {
    return settingsRef.current[key as K] as SettingValueType<K>;
  }, []);

  const restoreDefaults = useCallback(() => {
    setSettings(defaults());
  }, [defaults]);

  return {
    settings,
    getSetting,
    setSetting,
    restoreDefaults,
    loadSettingsFromQuery,
    saveSettingsToLocalStorage,
  };
}
