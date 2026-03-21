"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Widget from "@/components/widget/Widget";
import { Language, languages, tl as translate } from "@/i18n";
import { ShowRanking, BackgroundType } from "@/types";
import GenerateModal from "@/components/ui/GenerateModal";
import RestoreModal from "@/components/ui/RestoreModal";
import Checkbox from "@/components/ui/Checkbox";
import InfoBox from "@/components/ui/InfoBox";
import ColorPicker from "@/components/ui/ColorPicker";
import TabSelect from "@/components/ui/TabSelect";
import LanguageSelect from "@/components/ui/LanguageSelect";
import { LanguageContext, SettingsContext } from "@/config/context";
import { useSettings, SettingDefinition, SettingKey } from "@/config/manager";
import { SETTINGS_DEFINITIONS } from "@/config/definitions";
import { colorSchemes, fonts, styles } from "@/config/themes";
import { getPlayerProfile } from "@/lib/faceit-client";
import { UserIcon } from "@/components/icons";
import { Section, SectionLabel, Field, StatSlot, RangeField } from "./FormPrimitives";
import {
  DEFAULT_USERNAME,
  USERNAME_MAX_LENGTH,
  USERNAME_DEBOUNCE_MS,
  PREVIEW_BACKGROUNDS,
  DEFAULT_PREVIEW_BACKGROUND,
  MATCH_COUNT_OPTIONS,
} from "@/constants/generator";
import { STORAGE_USERNAME, STORAGE_LANGUAGE } from "@/constants/storage";

const PREVIEW_BASE_WIDTH = 540;

function PreviewScaler({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState<number | undefined>();

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const update = () => {
      const containerWidth = container.clientWidth;
      const newScale = Math.min(1, containerWidth / PREVIEW_BASE_WIDTH);
      setScale(newScale);
      setContentHeight(content.scrollHeight * newScale);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={className} style={{ height: contentHeight }}>
      <div
        ref={contentRef}
        style={{
          width: `${PREVIEW_BASE_WIDTH}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function Generator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customCSSInputRef = useRef<HTMLInputElement>(null);

  const [playerExists, setPlayerExists] = useState(true);
  const [generatedURL, setGeneratedURL] = useState<string | undefined>();
  const [username, setUsername] = useState(DEFAULT_USERNAME);
  const [playerElo, setPlayerElo] = useState(100);
  const [playerLevel, setPlayerLevel] = useState(1);
  const [playerAvatar, setPlayerAvatar] = useState<string | undefined>();
  const [language, setLanguage] = useState<Language>(languages[0]);
  const [previewBackground, setPreviewBackground] = useState(DEFAULT_PREVIEW_BACKGROUND);
  const [restoreSettingsModalOpen, setRestoreModalOpen] = useState(false);
  const [headerActionsEl, setHeaderActionsEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setHeaderActionsEl(document.getElementById("header-actions"));
  }, []);

  useEffect(() => {
    const savedUsername = localStorage.getItem(STORAGE_USERNAME);
    if (savedUsername) setUsername(savedUsername);
    const browserLang = navigator.language.toLowerCase();
    const lang =
      languages.find((l) => l.id === searchParams.get("lang")) ||
      languages.find((l) => l.id === localStorage.getItem(STORAGE_LANGUAGE) || "") ||
      languages.find((l) => l.id === browserLang) ||
      languages.find((l) => browserLang.startsWith(l.id)) ||
      languages.find((l) => l.id.startsWith(browserLang));
    if (lang) setLanguage(lang);
  }, [searchParams]);

  const tl = useCallback(
    (text: string, args?: string[]) => translate(language, text, args),
    [language],
  );

  const { settings, getSetting, setSetting, restoreDefaults, saveSettingsToLocalStorage } =
    useSettings(false, true);

  useEffect(() => {
    if (!settings || !tl) return;
    const timeout = setTimeout(() => {
      getPlayerProfile(username).then((res) => {
        if (res && res.games.cs2) {
          setSetting("playerId", res.player_id);
          setPlayerAvatar(res.avatar);
          setPlayerElo(res.games.cs2.faceit_elo);
          setPlayerLevel(res.games.cs2.skill_level);
          setPlayerExists(true);
        } else {
          setPlayerElo(100);
          setPlayerLevel(1);
          setPlayerExists(false);
        }
      });
    }, USERNAME_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [username]);

  const generateWidgetURL = useCallback(() => {
    const params: Record<string, string | number | boolean | string[] | undefined> = {};
    Object.entries(SETTINGS_DEFINITIONS).forEach(
      ([setting, definition]: [string, SettingDefinition]) => {
        if (!definition.query || definition.query.length === 0) return;
        if (definition.requirements?.length) {
          for (const req of definition.requirements) {
            if (getSetting(req.setting as SettingKey) !== req.value) return;
          }
        }
        if (getSetting(setting) === undefined) return;
        params[definition.query[0]] = getSetting(setting);
      },
    );
    if (!params.lang) params.lang = language.id;
    params.stats = [
      settings.statSlot1,
      settings.statSlot2,
      settings.statSlot3,
      settings.statSlot4,
    ].toString();
    setGeneratedURL(
      `${window.location.protocol}//${window.location.host}/widget/?${Object.entries(params)
        .map((p) => `${p[0]}=${p[1]}`)
        .join("&")}`,
    );
    saveSettingsToLocalStorage();
    localStorage.setItem(STORAGE_USERNAME, username);
  }, [settings, getSetting, language, saveSettingsToLocalStorage, username]);

  const SETTINGS = { settings, get: getSetting, set: setSetting };

  const selectedFont = fonts.find((f) => f.id === settings.font);

  return (
    <LanguageContext.Provider value={tl}>
      <SettingsContext.Provider value={SETTINGS}>
        <GenerateModal language={language} url={generatedURL} setURL={setGeneratedURL} />
        <RestoreModal
          open={restoreSettingsModalOpen}
          setOpen={setRestoreModalOpen}
          setUsername={setUsername}
          restoreDefaults={restoreDefaults}
        />
        {headerActionsEl &&
          createPortal(
            <>
              <LanguageSelect
                value={language.id}
                id="language"
                name="language"
                onChange={(lang) => {
                  const l = lang || languages[0];
                  setLanguage(l);
                  localStorage.setItem(STORAGE_LANGUAGE, l.id);
                  router.push(`?lang=${l.id}`);
                }}
              />
              <button
                className="!w-auto !bg-white/[0.03] hover:!bg-white/[0.06] text-text-dim hover:text-text-muted text-xs !rounded-lg !px-3 !py-1 !border-white/[0.04]"
                onClick={() => setRestoreModalOpen(true)}
              >
                <span className="sm:hidden">{tl("generator.restore_defaults.short")}</span>
                <span className="hidden sm:inline">{tl("generator.restore_defaults.button")}</span>
              </button>
            </>,
            headerActionsEl,
          )}

        <div className="flex-1 flex flex-col min-[1200px]:flex-row gap-3 animate-fade-up">
          {/* ── Settings ── */}
          <div className="glass flex-1 min-w-0 overflow-hidden">
            <div className="grid min-[1200px]:grid-cols-[1fr,1fr]">
              {/* Left */}
              <div className="min-[1200px]:border-r border-white/[0.04]">
                {/* Player */}
                <Section>
                  <SectionLabel>{tl("generator.settings.title")}</SectionLabel>
                  <div className="flex gap-2.5 items-end mt-2">
                    <div className="relative group shrink-0 self-center">
                      {playerAvatar ? (
                        <img
                          src={playerAvatar}
                          className="size-11 rounded-[14px] object-cover ring-1 ring-white/[0.08] group-hover:ring-white/[0.15] transition-all"
                          alt=""
                        />
                      ) : (
                        <span className="size-11 rounded-[14px] bg-white/[0.04] ring-1 ring-white/[0.08] flex items-center justify-center text-text-dim">
                          <UserIcon />
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <label htmlFor="username" className="field-label">
                        {tl("generator.settings.faceit_name")}
                      </label>
                      <input
                        id="username"
                        name="username"
                        autoComplete="off"
                        max={USERNAME_MAX_LENGTH}
                        value={username}
                        onChange={(e) => {
                          if (e.target.value.length <= USERNAME_MAX_LENGTH)
                            setUsername(e.target.value);
                        }}
                      />
                    </div>
                    <Field
                      label={tl("generator.settings.widget_language")}
                      htmlFor="widget-language"
                      className="flex-1 min-w-0"
                    >
                      <LanguageSelect
                        value={(getSetting("widgetLanguage") as string | undefined) ?? language.id}
                        id="widget-language"
                        name="widget-language"
                        onChange={(lang) => setSetting("widgetLanguage", lang?.id)}
                      />
                    </Field>
                  </div>
                  {!playerExists && (
                    <InfoBox content={tl("generator.settings.player_not_found")} style="severe" />
                  )}
                </Section>

                {/* Display */}
                <Section>
                  <SectionLabel>{tl("generator.settings.display")}</SectionLabel>
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-[3px]">
                    <Checkbox
                      text={tl("generator.settings.show_username")}
                      setting="showUsername"
                    />
                    <Checkbox
                      text={tl("generator.settings.show_elo_suffix")}
                      setting="showEloSuffix"
                    />
                    <Checkbox text={tl("generator.settings.show_elo_diff")} setting="showEloDiff" />
                    <Checkbox
                      text={tl("generator.settings.show_elo_progress_bar")}
                      setting="showEloProgressBar"
                    />
                    <Checkbox text={tl("generator.settings.show_icons")} setting="showIcons" />
                    <Checkbox text={tl("generator.settings.show_kd")} setting="showStatistics" />
                    <Checkbox text={tl("generator.settings.auto_width")} setting="autoWidth" />
                    <Checkbox text={tl("generator.settings.save_session")} setting="saveSession" />
                  </div>
                  <div className="mt-1.5">
                    <span className="field-label">{tl("generator.settings.show_ranking")}</span>
                    <TabSelect
                      value={getSetting("showRanking") as ShowRanking}
                      options={Object.entries(ShowRanking)
                        .filter(([, v]) => typeof v === "number")
                        .map(([key, value]) => ({
                          value: value as ShowRanking,
                          label: tl(`ranking_state.${key}`),
                        }))}
                      onChange={(v) => setSetting("showRanking", v)}
                    />
                  </div>
                </Section>
              </div>

              {/* Right */}
              <div>
                {/* Theme */}
                <Section>
                  <SectionLabel>{tl("generator.theme.title")}</SectionLabel>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <Field label={tl("generator.theme.color_scheme")} htmlFor="color-scheme">
                      <select
                        id="color-scheme"
                        name="color-scheme"
                        value={getSetting("colorScheme") as string}
                        onChange={(e) => setSetting("colorScheme", e.target.value)}
                      >
                        {colorSchemes.map((s) => (
                          <option key={s} value={s}>
                            {tl(`scheme.${s}`)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={tl("generator.theme.style")} htmlFor="style">
                      <select
                        id="style"
                        name="style"
                        value={getSetting("style") as string}
                        onChange={(e) => setSetting("style", e.target.value)}
                      >
                        {styles.map((s) =>
                          s.hidden ? null : (
                            <option key={s.id} value={s.id}>
                              {tl(`style.${s.id}`)}{" "}
                              {s.experimental ? `(${tl("generator.experimental")})` : ""}
                            </option>
                          ),
                        )}
                      </select>
                    </Field>
                    <Field label={tl("generator.theme.font")} htmlFor="font">
                      <select
                        id="font"
                        name="font"
                        value={getSetting("font") as string}
                        onChange={(e) => setSetting("font", e.target.value)}
                      >
                        {fonts.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <Checkbox text={tl("generator.theme.show_border")} setting="showBorder" />
                  {getSetting("style") === "custom" && (
                    <Field
                      label={
                        <>
                          {tl("generator.theme.custom_css.title")}{" "}
                          <span className="text-primary text-xs bg-primary/10 px-1 py-px rounded normal-case tracking-normal">
                            {tl("generator.experimental")}
                          </span>
                        </>
                      }
                      htmlFor="custom-css"
                      className="mt-1"
                    >
                      <input
                        id="custom-css"
                        name="custom-css"
                        autoComplete="off"
                        defaultValue={getSetting("customCSS")}
                        ref={customCSSInputRef}
                        onKeyDown={(e) => {
                          if (e.code === "Enter")
                            setSetting("customCSS", customCSSInputRef.current?.value as string);
                        }}
                      />
                      <span className="text-xs text-text-dim leading-none">
                        {tl("generator.theme.custom_css.apply")}
                      </span>
                    </Field>
                  )}
                  {getSetting("colorScheme") === "custom" && (
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5">
                      <ColorPicker
                        text={tl("generator.theme.text_color")}
                        setting="customTextColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.subtext_color")}
                        setting="customSubtextColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.text_shadow_color")}
                        setting="customTextShadowColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.background_color")}
                        setting="customBackgroundColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.border_color_1")}
                        setting="customBorderColor1"
                      />
                      <ColorPicker
                        text={tl("generator.theme.border_color_2")}
                        setting="customBorderColor2"
                      />
                      <ColorPicker
                        text={tl("generator.theme.wins_color")}
                        setting="customWinsColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.losses_color")}
                        setting="customLossesColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.wins_text_color")}
                        setting="customWinsTextColor"
                      />
                      <ColorPicker
                        text={tl("generator.theme.losses_text_color")}
                        setting="customLossesTextColor"
                      />
                    </div>
                  )}
                </Section>

                {/* Background */}
                <Section>
                  <SectionLabel>{tl("generator.theme.background.type")}</SectionLabel>
                  <select
                    id="background-type"
                    name="background-type"
                    className="mt-2"
                    value={getSetting("backgroundType")}
                    onChange={(e) => setSetting("backgroundType", e.currentTarget.value)}
                  >
                    {Object.values(BackgroundType).map((t) => (
                      <option key={t} value={t}>
                        {tl(`generator.theme.background.type.${t}`)}
                      </option>
                    ))}
                  </select>
                  {getSetting("backgroundType") !== BackgroundType.NONE && (
                    <>
                      {!playerAvatar && (
                        <InfoBox
                          style="info"
                          content={
                            <span className="text-[13px]">
                              {tl("generator.theme.background.no_avatar", [username])}
                            </span>
                          }
                        />
                      )}
                      <RangeField
                        id="bg-opacity"
                        label={tl("generator.theme.background.adjust_opacity")}
                        value={getSetting("backgroundImageOpacity")}
                        min={0.01}
                        max={1}
                        step={0.01}
                        display={`${Math.round(getSetting("backgroundImageOpacity") * 100)}%`}
                        onChange={(v) => setSetting("backgroundImageOpacity", v)}
                      />
                      {getSetting("backgroundImageOpacity") > 0.5 && (
                        <InfoBox
                          style="warn"
                          content={
                            <span className="text-[13px]">
                              {tl("generator.theme.background.readability_warning")}
                            </span>
                          }
                        />
                      )}
                      <RangeField
                        id="bg-blur"
                        label={tl("generator.theme.background.blur")}
                        value={getSetting("blurLength")}
                        min={0}
                        max={10}
                        step={1}
                        display={`${getSetting("blurLength")}`}
                        onChange={(v) => setSetting("blurLength", v)}
                      />
                    </>
                  )}
                  <RangeField
                    id="widget-opacity"
                    label={tl("generator.theme.adjust_opacity")}
                    value={getSetting("widgetOpacity")}
                    min={0}
                    max={1}
                    step={0.01}
                    display={`${Math.round(getSetting("widgetOpacity") * 100)}%`}
                    onChange={(v) => setSetting("widgetOpacity", v)}
                  />
                </Section>

                {/* Statistics */}
                <Section last>
                  <SectionLabel>{tl("generator.stats.title")}</SectionLabel>
                  {!getSetting("showStatistics") && (
                    <InfoBox
                      content={
                        <span className="text-[13px]">{tl("generator.stats.disabled")}</span>
                      }
                      style="warn"
                    />
                  )}
                  <div className="grid grid-cols-2 min-[1200px]:grid-cols-4 gap-2 mt-2">
                    <StatSlot slot="1" setting="statSlot1" />
                    <StatSlot slot="2" setting="statSlot2" />
                    <StatSlot slot="3" setting="statSlot3" />
                    <StatSlot slot="4" setting="statSlot4" />
                  </div>
                  <Checkbox
                    text={tl("generator.settings.only_official_matches")}
                    setting="onlyOfficialMatchesCount"
                  />
                  <div className="mt-1">
                    <span className="field-label">{tl("generator.stats.match_count")}</span>
                    <TabSelect
                      value={getSetting("averageStatsMatchCount") as number}
                      options={MATCH_COUNT_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
                      onChange={(v) => setSetting("averageStatsMatchCount", v)}
                    />
                  </div>
                  <RangeField
                    id="refresh-interval"
                    label={tl("generator.settings.refresh_delay")}
                    value={getSetting("refreshInterval") as number}
                    min={10}
                    max={60}
                    step={5}
                    display={`${getSetting("refreshInterval")}s`}
                    onChange={(v) => setSetting("refreshInterval", v)}
                  />
                </Section>
              </div>
            </div>
          </div>

          {/* ── Preview ── */}
          <div
            className="min-[1200px]:w-[574px] shrink-0 animate-fade-up"
            style={{ animationDelay: "60ms" }}
          >
            <div className="glass p-3.5 min-[1200px]:sticky min-[1200px]:top-[57px] [backface-visibility:hidden]">
              <SectionLabel>{tl("generator.preview.title")}</SectionLabel>
              <PreviewScaler className="mt-2">
                <div
                  className={`${getSetting("style")}-theme ${getSetting("colorScheme")}-scheme preview ${previewBackground}${selectedFont?.id === "arial-pixel" ? " font-pixel" : ""}`}
                  style={{ fontFamily: selectedFont?.variable, fontSize: selectedFont?.sizeScale ? `${selectedFont.sizeScale}em` : undefined }}
                >
                  {(getSetting("style") !== "custom" ||
                    getSetting("customCSS") !== "https://example.com") && (
                    <Widget
                      preview
                      previewBackground={playerAvatar}
                      previewUsername={username}
                      previewElo={playerElo}
                      previewLevel={playerLevel}
                      previewLanguage={language}
                    />
                  )}
                </div>
              </PreviewScaler>
              <div className="flex gap-2 mt-2">
                <div className="flex-1">
                  <label htmlFor="preview-bg" className="sr-only">
                    Preview background
                  </label>
                  <select
                    id="preview-bg"
                    name="preview-bg"
                    value={previewBackground}
                    onChange={(e) => setPreviewBackground(e.target.value)}
                  >
                    {PREVIEW_BACKGROUNDS.map((bg) => (
                      <option key={bg} value={bg}>
                        {tl(`generator.preview.${bg}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="flex-1 !bg-gradient-to-r !from-primary !to-[#ff7733] hover:!brightness-110 !text-white font-semibold !border-0 shadow-[0_4px_24px_-4px_rgba(255,85,0,0.35)] hover:shadow-[0_4px_32px_-4px_rgba(255,85,0,0.5)] transition-all"
                  onClick={generateWidgetURL}
                >
                  {tl("generator.generate.button")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </SettingsContext.Provider>
    </LanguageContext.Provider>
  );
}
