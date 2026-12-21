"use client";

import React, { useMemo, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Film,
  Monitor,
  Palette,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  THEME_PRESETS,
  applyThemePreset,
  parseThemePresetJson,
  resolveThemeVisuals,
  serializeThemePresetJson,
  type AmbientEffect,
  type AmbientIntensity,
  type CampaignCutId,
  type SavedCustomTheme,
  type StorefrontConfig,
  type ThemeBodyFont,
  type ThemeBorderRadius,
  type ThemeBorderWidth,
  type ThemeButtonStyle,
  type ThemeCardAspect,
  type ThemeCardStyle,
  type ThemeDisplayFont,
  type ThemeDisplayScale,
  type ThemeDisplayTracking,
  type ThemeHeadingCase,
  type ThemeHeroTreatment,
  type ThemeMotionStyle,
  type ThemeNavbarStyle,
  type ThemePalette,
  type ThemePresetId,
  type ThemeSurfaceTexture,
  type ThemeTypographyMood,
} from "@/lib/core-catalog";
import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";
import { CAMPAIGN_CUTS } from "@/lib/trailer-engine";

interface ThemesTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
}

const PRESET_OPTIONS: Array<{
  id: ThemePresetId;
  label: string;
  desc: string;
}> = [
  { id: "signature", label: "Signature", desc: "Obsidian + alabaster monochrome" },
  { id: "christmas", label: "Christmas", desc: "Ivory wool + evergreen + snow" },
  { id: "new_year", label: "New Year", desc: "Obsidian night + gold + sparkles" },
  { id: "holi", label: "Holi", desc: "Daylight gallery + gulal powder" },
  { id: "diwali", label: "Diwali", desc: "Saffron gold + warm sandstone" },
  { id: "monsoon_noir", label: "Monsoon Noir", desc: "Slate storm + silver + rain" },
  {
    id: "desert_travertine",
    label: "Desert Travertine",
    desc: "Warm limestone + espresso serif",
  },
  {
    id: "cyber_obsidian",
    label: "Cyber Obsidian",
    desc: "Matte charcoal + acid lime + grid",
  },
  { id: "collection", label: "Collection", desc: "Active Core collection override" },
  { id: "drop", label: "Drop", desc: "Drop campaign palette" },
  { id: "custom", label: "Custom", desc: "Full manual Theme DNA" },
];

const NAVBAR_OPTIONS: Array<{ id: ThemeNavbarStyle; label: string }> = [
  { id: "glass_float", label: "Glass Float" },
  { id: "solid_minimal", label: "Solid Minimal" },
  { id: "floating_pill", label: "Floating Pill" },
  { id: "inverted_bar", label: "Inverted Bar" },
];

const DISPLAY_FONT_OPTIONS: Array<{ id: ThemeDisplayFont; label: string }> = [
  { id: "anton", label: "Anton Poster" },
  { id: "syne", label: "Syne Brutalist" },
  { id: "instrument_serif", label: "Instrument Serif" },
  { id: "space_grotesk", label: "Space Grotesk" },
  { id: "mono", label: "JetBrains Mono" },
];

const BODY_FONT_OPTIONS: Array<{ id: ThemeBodyFont; label: string }> = [
  { id: "space_grotesk", label: "Space Grotesk" },
  { id: "mono", label: "JetBrains Mono" },
  { id: "instrument_serif", label: "Instrument Serif" },
];

const HEADING_CASE_OPTIONS: Array<{ id: ThemeHeadingCase; label: string }> = [
  { id: "uppercase", label: "Uppercase" },
  { id: "normal", label: "Editorial Case" },
];

const DISPLAY_SCALE_OPTIONS: Array<{ id: ThemeDisplayScale; label: string }> = [
  { id: "compact", label: "Compact" },
  { id: "editorial", label: "Editorial" },
  { id: "monumental", label: "Monumental" },
];

const CARD_ASPECT_OPTIONS: Array<{ id: ThemeCardAspect; label: string }> = [
  { id: "portrait_4_5", label: "4:5 Portrait" },
  { id: "tall_3_4", label: "3:4 Tall" },
  { id: "square_1_1", label: "1:1 Square" },
];

const BORDER_WIDTH_OPTIONS: Array<{ id: ThemeBorderWidth; label: string }> = [
  { id: "hairline", label: "1px Hairline" },
  { id: "bold", label: "2px Bold" },
];

const MOTION_OPTIONS: Array<{ id: ThemeMotionStyle; label: string }> = [
  { id: "snappy", label: "Snappy" },
  { id: "editorial_slow", label: "Editorial Slow" },
  { id: "reduced", label: "Reduced" },
];

const AMBIENT_OPTIONS: Array<{ id: AmbientEffect; label: string }> = [
  { id: "none", label: "None" },
  { id: "snow", label: "Snowfall" },
  { id: "sparkles", label: "Sparkles" },
  { id: "holi_powder", label: "Holi Powder" },
  { id: "rain", label: "Monsoon Rain" },
  { id: "embers", label: "Diwali Embers" },
  { id: "confetti", label: "Confetti" },
];

const TYPOGRAPHY_OPTIONS: Array<{ id: ThemeTypographyMood; label: string }> = [
  { id: "brutalist", label: "Brutalist" },
  { id: "editorial", label: "Editorial" },
  { id: "cyber", label: "Cyber" },
  { id: "luxury_minimal", label: "Luxury Minimal" },
];

const TRACKING_OPTIONS: Array<{ id: ThemeDisplayTracking; label: string }> = [
  { id: "tight", label: "Tight" },
  { id: "normal", label: "Normal" },
  { id: "wide", label: "Wide" },
];

const TEXTURE_OPTIONS: Array<{ id: ThemeSurfaceTexture; label: string }> = [
  { id: "clean", label: "Clean" },
  { id: "grain", label: "Film Grain" },
  { id: "draft_grid", label: "Draft Grid" },
  { id: "dot_matrix", label: "Dot Matrix" },
  { id: "radial_glow", label: "Radial Glow" },
  { id: "mesh_gradient", label: "Mesh Gradient" },
];

const HERO_OPTIONS: Array<{ id: ThemeHeroTreatment; label: string }> = [
  { id: "cinematic_vignette", label: "Cinematic Vignette" },
  { id: "accent_duotone", label: "Accent Duotone" },
  { id: "spotlight_beam", label: "Spotlight Beam" },
  { id: "scanline_noir", label: "Scanline Noir" },
  { id: "festive_frame", label: "Festive Frame" },
];

const CARD_OPTIONS: Array<{ id: ThemeCardStyle; label: string }> = [
  { id: "sharp_gallery", label: "Sharp Gallery" },
  { id: "glass_frosted", label: "Glass Frosted" },
  { id: "brutalist_stamp", label: "Brutalist Stamp" },
  { id: "elevated_editorial", label: "Elevated Editorial" },
];

const RADIUS_OPTIONS: Array<{ id: ThemeBorderRadius; label: string }> = [
  { id: "none", label: "0px Sharp" },
  { id: "micro", label: "4px Micro" },
  { id: "soft", label: "12px Soft" },
  { id: "pill", label: "24px Pill" },
];

const BUTTON_OPTIONS: Array<{ id: ThemeButtonStyle; label: string }> = [
  { id: "solid", label: "Solid" },
  { id: "outline", label: "Outline" },
  { id: "glow", label: "Soft Glow" },
  { id: "brutalist_shadow", label: "Brutalist Shadow" },
];

const PALETTE_FIELDS: Array<{ key: keyof ThemePalette; label: string }> = [
  { key: "bg", label: "Background" },
  { key: "surface", label: "Surface" },
  { key: "ink", label: "Ink Text" },
  { key: "muted", label: "Muted Text" },
  { key: "accent", label: "Accent" },
  { key: "accentForeground", label: "Accent Text" },
  { key: "border", label: "Border" },
];

function isDarkHex(hex: string): boolean {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length !== 6) return false;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  if (!Number.isFinite(r + g + b)) return false;
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

export default function ThemesTab({ draft, patchDraft }: ThemesTabProps) {
  const { theme, campaignStudio } = draft;
  const [newThemeName, setNewThemeName] = useState("");
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonNotice, setJsonNotice] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const visuals = useMemo(
    () => resolveThemeVisuals(theme, draft.coreStore.collections),
    [theme, draft.coreStore.collections]
  );

  const updateTheme = (patch: Partial<StorefrontConfig["theme"]>) => {
    patchDraft("theme", { ...theme, ...patch });
  };

  const updateCustomPalette = (key: keyof ThemePalette, value: string) => {
    updateTheme({
      activePreset: "custom",
      customPalette: {
        ...theme.customPalette,
        [key]: value,
      },
    });
  };

  const handleSelectPreset = (presetId: ThemePresetId) => {
    const nextTheme = applyThemePreset(theme, presetId);
    const nextVisuals = resolveThemeVisuals(
      nextTheme,
      draft.coreStore.collections
    );
    patchDraft("accentColor", nextVisuals.palette.accent);
    patchDraft("theme", nextTheme);
  };

  const handleInvertTheme = () => {
    const currentlyDark = isDarkHex(visuals.palette.bg);
    const nextPalette: ThemePalette = currentlyDark
      ? {
          bg: "#FFFFFF",
          surface: "#F4F4F5",
          ink: "#0A0A0A",
          muted: "#5C5C64",
          accent: "#111113",
          accentForeground: "#FFFFFF",
          border: "#E5E5E7",
        }
      : {
          bg: "#09090B",
          surface: "#121216",
          ink: "#F4F4F5",
          muted: "#A1A1AA",
          accent: "#FFFFFF",
          accentForeground: "#09090B",
          border: "#27272A",
        };
    patchDraft("accentColor", nextPalette.accent);
    updateTheme({
      activePreset: "custom",
      customPalette: nextPalette,
      gradientFrom: nextPalette.bg,
      gradientTo: nextPalette.surface,
      announcementBg: currentlyDark ? "#111113" : "#F4F4F5",
      announcementInk: currentlyDark ? "#FFFFFF" : "#09090B",
    });
  };

  const buildSnapshotFromCurrent = (name: string): SavedCustomTheme => ({
    id: `theme-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    palette: { ...visuals.palette },
    gradientFrom: visuals.gradientFrom,
    gradientTo: visuals.gradientTo,
    typographyMood: visuals.typographyMood,
    displayTracking: visuals.displayTracking,
    surfaceTexture: visuals.surfaceTexture,
    cardStyle: visuals.cardStyle,
    borderRadius: visuals.borderRadius,
    buttonStyle: visuals.buttonStyle,
    heroTreatment: visuals.heroTreatment,
    ambientEffect: visuals.ambientEffect,
    ambientIntensity: visuals.ambientIntensity,
    seasonalBadgeText: visuals.seasonalBadgeText || undefined,
    navbarStyle: visuals.navbarStyle,
    displayFont: visuals.displayFont,
    bodyFont: visuals.bodyFont,
    headingCase: visuals.headingCase,
    displayScale: visuals.displayScale,
    cardAspect: visuals.cardAspect,
    borderWidth: visuals.borderWidth,
    heroScrimOpacity: visuals.heroScrimOpacity,
    textureOpacity: visuals.textureOpacity,
    particleSpeed: visuals.particleSpeed,
    particleOpacity: visuals.particleOpacity,
    motionStyle: visuals.motionStyle,
    announcementBg: visuals.announcementBg,
    announcementInk: visuals.announcementInk,
    createdAt: new Date().toISOString(),
  });

  const handleSaveCustomTheme = () => {
    const cleanName =
      newThemeName.trim() ||
      `Custom ${String((theme.savedPresets?.length || 0) + 1).padStart(2, "0")}`;
    const saved = buildSnapshotFromCurrent(cleanName);
    const nextSaved = [saved, ...(theme.savedPresets || [])].slice(0, 24);
    updateTheme({ savedPresets: nextSaved });
    setNewThemeName("");
  };

  const handleDuplicateSavedTheme = (saved: SavedCustomTheme) => {
    const copy: SavedCustomTheme = {
      ...saved,
      id: `theme-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${saved.name} Copy`,
      createdAt: new Date().toISOString(),
    };
    const nextSaved = [copy, ...(theme.savedPresets || [])].slice(0, 24);
    updateTheme({ savedPresets: nextSaved });
  };

  const handleLoadSavedTheme = (saved: SavedCustomTheme) => {
    patchDraft("accentColor", saved.palette.accent);
    updateTheme({
      activePreset: "custom",
      customPalette: { ...saved.palette },
      gradientFrom: saved.gradientFrom || saved.palette.bg,
      gradientTo: saved.gradientTo || saved.palette.surface,
      typographyMood: saved.typographyMood,
      displayTracking: saved.displayTracking,
      surfaceTexture: saved.surfaceTexture,
      cardStyle: saved.cardStyle,
      borderRadius: saved.borderRadius,
      buttonStyle: saved.buttonStyle,
      heroTreatment: saved.heroTreatment,
      ambientEffect: saved.ambientEffect,
      ambientIntensity: saved.ambientIntensity,
      seasonalBadgeText: saved.seasonalBadgeText || "",
      navbarStyle: saved.navbarStyle || theme.navbarStyle,
      displayFont: saved.displayFont || theme.displayFont,
      bodyFont: saved.bodyFont || theme.bodyFont,
      headingCase: saved.headingCase || theme.headingCase,
      displayScale: saved.displayScale || theme.displayScale,
      cardAspect: saved.cardAspect || theme.cardAspect,
      borderWidth: saved.borderWidth || theme.borderWidth,
      heroScrimOpacity:
        typeof saved.heroScrimOpacity === "number"
          ? saved.heroScrimOpacity
          : theme.heroScrimOpacity,
      textureOpacity:
        typeof saved.textureOpacity === "number"
          ? saved.textureOpacity
          : theme.textureOpacity,
      particleSpeed:
        typeof saved.particleSpeed === "number"
          ? saved.particleSpeed
          : theme.particleSpeed,
      particleOpacity:
        typeof saved.particleOpacity === "number"
          ? saved.particleOpacity
          : theme.particleOpacity,
      motionStyle: saved.motionStyle || theme.motionStyle,
      announcementBg: saved.announcementBg || saved.palette.ink,
      announcementInk: saved.announcementInk || saved.palette.bg,
    });
  };

  const handleDeleteSavedTheme = (id: string) => {
    updateTheme({
      savedPresets: (theme.savedPresets || []).filter((t) => t.id !== id),
    });
  };

  const handleExportThemeJson = async () => {
    const serialized = serializeThemePresetJson(theme);
    setJsonInput(serialized);
    setJsonOpen(true);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(serialized);
        setCopiedJson(true);
        window.setTimeout(() => setCopiedJson(false), 1800);
      }
      const blob = new Blob([serialized], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `knitx-theme-${visuals.presetId}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setJsonNotice("Exported Theme DNA JSON and copied to clipboard.");
    } catch {
      setJsonNotice("Generated Theme DNA JSON below.");
    }
  };

  const handleImportThemeJson = () => {
    const result = parseThemePresetJson(jsonInput, theme);
    if (!result.ok) {
      setJsonNotice(result.error);
      return;
    }
    const nextVisuals = resolveThemeVisuals(
      result.theme,
      draft.coreStore.collections
    );
    patchDraft("accentColor", nextVisuals.palette.accent);
    patchDraft("theme", result.theme);
    setJsonNotice("Imported Theme DNA JSON into live draft.");
  };

  const updateStudio = (patch: Partial<StorefrontConfig["campaignStudio"]>) => {
    patchDraft("campaignStudio", { ...campaignStudio, ...patch });
  };

  const previewCardAspect =
    visuals.cardAspect === "tall_3_4"
      ? "3 / 4"
      : visuals.cardAspect === "square_1_1"
        ? "1 / 1"
        : "4 / 5";

  return (
    <div id="kx-admin-themes-tab" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* LEFT (7 COLS): FULL THEME DNA STUDIO CONTROLS */}
        <div className="space-y-6 xl:col-span-7">
          {/* 1. 11 Theme Presets + 1-Click Dark/Light Invert */}
          <section className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-3">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#000000]" />
                <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                  THEME PRESETS (11 MODES)
                </h2>
              </div>
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleInvertTheme}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors hover:border-[#000000]"
              >
                <RefreshCw className="h-3 w-3" />
                <span>DARK / LIGHT INVERT</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PRESET_OPTIONS.map((opt) => {
                const active = theme.activePreset === opt.id;
                const builtinPalette =
                  opt.id in THEME_PRESETS
                    ? THEME_PRESETS[opt.id as keyof typeof THEME_PRESETS]
                        .palette
                    : visuals.palette;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => handleSelectPreset(opt.id)}
                    className={`cursor-pointer rounded-[2px] border p-3 text-left transition-colors ${
                      active
                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                        : "border-[#E5E5E7] bg-[#F8F8F9] text-[#000000] hover:border-[#000000]"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-1.5">
                      {[
                        builtinPalette.bg,
                        builtinPalette.surface,
                        builtinPalette.ink,
                        builtinPalette.accent,
                      ].map((hex, idx) => (
                        <span
                          key={idx}
                          style={{ backgroundColor: hex }}
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                        />
                      ))}
                    </div>
                    <div className="font-mono text-[11px] font-bold uppercase tracking-[0.12em]">
                      {opt.label}
                    </div>
                    <div
                      className={`mt-0.5 text-[10px] ${
                        active ? "text-white/75" : "text-[#666666]"
                      }`}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {theme.activePreset === "collection" ? (
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
                  ACTIVE COLLECTION THEME
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.activeCollectionThemeId || ""}
                  onChange={(e) =>
                    updateTheme({ activeCollectionThemeId: e.target.value })
                  }
                  className="h-10 w-full max-w-md rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
                >
                  <option value="">Select Core Collection...</option>
                  {draft.coreStore.collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </section>

          {/* 2. Save / Duplicate / Delete / Export JSON / Import JSON */}
          <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E7] pb-3">
              <div className="flex items-center gap-2">
                <BookmarkPlus className="h-4 w-4 text-[#000000]" />
                <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                  SAVED &amp; PORTABLE THEMES ({theme.savedPresets?.length || 0})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => void handleExportThemeJson()}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                >
                  {copiedJson ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>EXPORT JSON</span>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setJsonOpen((v) => !v)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                >
                  <Upload className="h-3 w-3" />
                  <span>{jsonOpen ? "HIDE JSON" : "IMPORT JSON"}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                suppressHydrationWarning
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
                placeholder="Theme name (e.g. Obsidian Winter)"
                className="h-10 flex-1 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 text-[12px]"
              />
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleSaveCustomTheme}
                className="h-10 cursor-pointer rounded-[2px] bg-[#000000] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white"
              >
                SAVE THEME SNAPSHOT
              </button>
            </div>

            {jsonOpen ? (
              <div className="space-y-2 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3">
                <textarea
                  suppressHydrationWarning
                  rows={5}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder='Paste Theme DNA JSON here (e.g. { "schema": "knitx-theme-dna-v3", ... })'
                  className="w-full rounded-[2px] border border-[#E5E5E7] bg-white p-2.5 font-mono text-[11px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#666666]">
                    {jsonNotice || "Portable JSON preserves full Theme DNA tokens."}
                  </span>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleImportThemeJson}
                    className="h-8 cursor-pointer rounded-[2px] bg-[#000000] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white"
                  >
                    APPLY IMPORTED JSON
                  </button>
                </div>
              </div>
            ) : null}

            {(theme.savedPresets || []).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {(theme.savedPresets || []).map((saved) => (
                  <div
                    key={saved.id}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 py-1.5"
                  >
                    <span
                      style={{ backgroundColor: saved.palette.accent }}
                      className="h-3 w-3 rounded-full border border-black/15"
                    />
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleLoadSavedTheme(saved)}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[#000000] hover:underline"
                    >
                      {saved.name}
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleDuplicateSavedTheme(saved)}
                      aria-label={`Duplicate ${saved.name}`}
                      className="cursor-pointer text-[#666666] hover:text-[#000000]"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleDeleteSavedTheme(saved.id)}
                      aria-label={`Delete ${saved.name}`}
                      className="cursor-pointer text-[#666666] hover:text-[#000000]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          {/* 3. Full Theme DNA Controls */}
          <section className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between border-b border-[#E5E5E7] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#000000]" />
                <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                  HYPER-CUSTOMIZABLE THEME DNA
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                NAV · TYPE · CARDS · MOTION · FX
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  NAVBAR STYLE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.navbarStyle || "glass_float"}
                  onChange={(e) =>
                    updateTheme({
                      navbarStyle: e.target.value as ThemeNavbarStyle,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {NAVBAR_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  DISPLAY FONT
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.displayFont || "anton"}
                  onChange={(e) =>
                    updateTheme({
                      displayFont: e.target.value as ThemeDisplayFont,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {DISPLAY_FONT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  BODY FONT
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.bodyFont || "space_grotesk"}
                  onChange={(e) =>
                    updateTheme({
                      bodyFont: e.target.value as ThemeBodyFont,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {BODY_FONT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  HEADING CASE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.headingCase || "uppercase"}
                  onChange={(e) =>
                    updateTheme({
                      headingCase: e.target.value as ThemeHeadingCase,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {HEADING_CASE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  DISPLAY SCALE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.displayScale || "editorial"}
                  onChange={(e) =>
                    updateTheme({
                      displayScale: e.target.value as ThemeDisplayScale,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {DISPLAY_SCALE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  DISPLAY TRACKING
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.displayTracking}
                  onChange={(e) =>
                    updateTheme({
                      displayTracking: e.target.value as ThemeDisplayTracking,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {TRACKING_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  TYPOGRAPHY MOOD
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.typographyMood}
                  onChange={(e) =>
                    updateTheme({
                      typographyMood: e.target.value as ThemeTypographyMood,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {TYPOGRAPHY_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  SURFACE TEXTURE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.surfaceTexture}
                  onChange={(e) =>
                    updateTheme({
                      surfaceTexture: e.target.value as ThemeSurfaceTexture,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {TEXTURE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  HERO TREATMENT
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.heroTreatment}
                  onChange={(e) =>
                    updateTheme({
                      heroTreatment: e.target.value as ThemeHeroTreatment,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {HERO_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  CARD ARCHITECTURE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.cardStyle}
                  onChange={(e) =>
                    updateTheme({
                      cardStyle: e.target.value as ThemeCardStyle,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {CARD_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  CARD ASPECT RATIO
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.cardAspect || "portrait_4_5"}
                  onChange={(e) =>
                    updateTheme({
                      cardAspect: e.target.value as ThemeCardAspect,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {CARD_ASPECT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  BORDER RADIUS
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.borderRadius}
                  onChange={(e) =>
                    updateTheme({
                      borderRadius: e.target.value as ThemeBorderRadius,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {RADIUS_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  BORDER WEIGHT
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.borderWidth || "hairline"}
                  onChange={(e) =>
                    updateTheme({
                      borderWidth: e.target.value as ThemeBorderWidth,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {BORDER_WIDTH_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  BUTTON STYLE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.buttonStyle}
                  onChange={(e) =>
                    updateTheme({
                      buttonStyle: e.target.value as ThemeButtonStyle,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {BUTTON_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  MOTION STYLE
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.motionStyle || "editorial_slow"}
                  onChange={(e) =>
                    updateTheme({
                      motionStyle: e.target.value as ThemeMotionStyle,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {MOTION_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  AMBIENT CANVAS FX
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.ambientEffect}
                  onChange={(e) =>
                    updateTheme({
                      ambientEffect: e.target.value as AmbientEffect,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  {AMBIENT_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  FX INTENSITY
                </label>
                <select
                  suppressHydrationWarning
                  value={theme.ambientIntensity}
                  onChange={(e) =>
                    updateTheme({
                      ambientIntensity: e.target.value as AmbientIntensity,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
                >
                  <option value="subtle">Subtle</option>
                  <option value="medium">Medium</option>
                  <option value="festive">Festive</option>
                </select>
              </div>
            </div>

            {/* Precision Sliders: Hero Scrim, Texture Opacity, Particle Speed, Particle Opacity */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E7] pt-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <span>HERO SCRIM %</span>
                  <span className="text-[#000000]">
                    {visuals.heroScrimOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  suppressHydrationWarning
                  min={0}
                  max={85}
                  step={1}
                  value={visuals.heroScrimOpacity}
                  onChange={(e) =>
                    updateTheme({ heroScrimOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#000000]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <span>TEXTURE OPACITY %</span>
                  <span className="text-[#000000]">
                    {visuals.textureOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  suppressHydrationWarning
                  min={0}
                  max={100}
                  step={1}
                  value={visuals.textureOpacity}
                  onChange={(e) =>
                    updateTheme({ textureOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#000000]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <span>PARTICLE SPEED</span>
                  <span className="text-[#000000]">
                    {visuals.particleSpeed.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  suppressHydrationWarning
                  min={0.4}
                  max={2.2}
                  step={0.1}
                  value={visuals.particleSpeed}
                  onChange={(e) =>
                    updateTheme({ particleSpeed: Number(e.target.value) })
                  }
                  className="w-full accent-[#000000]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <span>PARTICLE OPACITY</span>
                  <span className="text-[#000000]">
                    {Math.round(visuals.particleOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  suppressHydrationWarning
                  min={0.15}
                  max={1.0}
                  step={0.05}
                  value={visuals.particleOpacity}
                  onChange={(e) =>
                    updateTheme({ particleOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#000000]"
                />
              </label>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                SEASONAL BADGE PILL
              </label>
              <input
                type="text"
                suppressHydrationWarning
                value={theme.seasonalBadgeText || ""}
                onChange={(e) =>
                  updateTheme({ seasonalBadgeText: e.target.value })
                }
                placeholder="e.g. DIWALI ATELIER · MONSOON NOIR"
                className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
              />
            </div>
          </section>

          {/* 4. 7 Palette Pickers + 2 Gradient Pickers + Announcement Colors */}
          <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="border-b border-[#E5E5E7] pb-3">
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                7 PALETTE TOKENS, GRADIENT &amp; ANNOUNCEMENT BAR
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PALETTE_FIELDS.map((field) => {
                const val = theme.customPalette[field.key] || "#FFFFFF";
                return (
                  <div
                    key={field.key}
                    className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3"
                  >
                    <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        suppressHydrationWarning
                        value={
                          /^#[0-9A-Fa-f]{6}$/.test(val) ? val : "#000000"
                        }
                        onChange={(e) =>
                          updateCustomPalette(
                            field.key,
                            e.target.value.toUpperCase()
                          )
                        }
                        className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                      />
                      <input
                        type="text"
                        suppressHydrationWarning
                        value={val}
                        onChange={(e) =>
                          updateCustomPalette(field.key, e.target.value)
                        }
                        className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
                      />
                    </div>
                  </div>
                );
              })}

              <div className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3">
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  GRADIENT FROM
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    suppressHydrationWarning
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(theme.gradientFrom)
                        ? theme.gradientFrom
                        : "#F5F4F0"
                    }
                    onChange={(e) =>
                      updateTheme({
                        gradientFrom: e.target.value.toUpperCase(),
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={theme.gradientFrom}
                    onChange={(e) =>
                      updateTheme({ gradientFrom: e.target.value })
                    }
                    className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
                  />
                </div>
              </div>

              <div className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3">
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  GRADIENT TO
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    suppressHydrationWarning
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(theme.gradientTo)
                        ? theme.gradientTo
                        : "#E7E5E0"
                    }
                    onChange={(e) =>
                      updateTheme({
                        gradientTo: e.target.value.toUpperCase(),
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={theme.gradientTo}
                    onChange={(e) =>
                      updateTheme({ gradientTo: e.target.value })
                    }
                    className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
                  />
                </div>
              </div>

              <div className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3">
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  ANNOUNCEMENT BG
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    suppressHydrationWarning
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(visuals.announcementBg)
                        ? visuals.announcementBg
                        : "#111113"
                    }
                    onChange={(e) =>
                      updateTheme({
                        announcementBg: e.target.value.toUpperCase(),
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={theme.announcementBg || visuals.announcementBg}
                    onChange={(e) =>
                      updateTheme({ announcementBg: e.target.value })
                    }
                    className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
                  />
                </div>
              </div>

              <div className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3">
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  ANNOUNCEMENT INK
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    suppressHydrationWarning
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(visuals.announcementInk)
                        ? visuals.announcementInk
                        : "#FFFFFF"
                    }
                    onChange={(e) =>
                      updateTheme({
                        announcementInk: e.target.value.toUpperCase(),
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={theme.announcementInk || visuals.announcementInk}
                    onChange={(e) =>
                      updateTheme({ announcementInk: e.target.value })
                    }
                    className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 5. Campaign Studio Embeds */}
          <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between border-b border-[#E5E5E7] pb-3">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-[#000000]" />
                <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                  CAMPAIGN STUDIO (/TRAILER)
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                EDITORIAL FILM · 6 CUTS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
                  FEATURED CAMPAIGN CUT
                </label>
                <select
                  suppressHydrationWarning
                  value={campaignStudio.featuredCut}
                  onChange={(e) =>
                    updateStudio({
                      featuredCut: e.target.value as CampaignCutId,
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
                >
                  {CAMPAIGN_CUTS.map((cut) => (
                    <option key={cut.id} value={cut.id}>
                      {cut.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-5">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateStudio({
                      embedLoopOnComingSoon: !campaignStudio.embedLoopOnComingSoon,
                    })
                  }
                  className={`h-9 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                    campaignStudio.embedLoopOnComingSoon
                      ? "border-[#000000] bg-[#000000] text-white"
                      : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
                  }`}
                >
                  Coming Soon Loop:{" "}
                  {campaignStudio.embedLoopOnComingSoon ? "ON" : "OFF"}
                </button>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateStudio({
                      allowDropsClearPhotosInTeasers:
                        !campaignStudio.allowDropsClearPhotosInTeasers,
                    })
                  }
                  className={`h-9 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                    campaignStudio.allowDropsClearPhotosInTeasers
                      ? "border-[#000000] bg-[#000000] text-white"
                      : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
                  }`}
                >
                  Drops Teasers:{" "}
                  {campaignStudio.allowDropsClearPhotosInTeasers
                    ? "CLEAR"
                    : "REDACTED"}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT (5 COLS): TOGGLEABLE DESKTOP / MOBILE LIVE STOREFRONT PREVIEW */}
        <div className="xl:col-span-5 xl:sticky xl:top-24">
          <div className="overflow-hidden rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E7] bg-[#F8F8F9] px-4 py-2.5">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#000000]">
                  LIVE STOREFRONT PREVIEW
                </span>
                <p className="font-mono text-[9px] uppercase text-[#666666]">
                  {visuals.presetId} · {visuals.navbarStyle} ·{" "}
                  {visuals.displayFont}
                </p>
              </div>

              <div className="inline-flex rounded-[2px] border border-[#E5E5E7] bg-white p-0.5">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setPreviewViewport("desktop")}
                  className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 font-mono text-[10px] uppercase ${
                    previewViewport === "desktop"
                      ? "bg-[#000000] text-white"
                      : "text-[#666666]"
                  }`}
                >
                  <Monitor className="h-3 w-3" />
                  <span>DESKTOP</span>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setPreviewViewport("mobile")}
                  className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 font-mono text-[10px] uppercase ${
                    previewViewport === "mobile"
                      ? "bg-[#000000] text-white"
                      : "text-[#666666]"
                  }`}
                >
                  <Smartphone className="h-3 w-3" />
                  <span>MOBILE</span>
                </button>
              </div>
            </div>

            <div className="bg-[#EFEFF1] p-4">
              <div
                style={{
                  backgroundColor: visuals.palette.bg,
                  color: visuals.palette.ink,
                  fontFamily: visuals.cssFontBody,
                }}
                className={`mx-auto overflow-hidden border border-black/15 transition-all duration-300 ${
                  previewViewport === "mobile" ? "max-w-[330px]" : "w-full"
                }`}
              >
                {/* Live Announcement */}
                <div
                  style={{
                    backgroundColor: visuals.announcementBg,
                    color: visuals.announcementInk,
                  }}
                  className="flex items-center justify-between px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]"
                >
                  <span className="truncate">
                    {draft.announcementText || "CUT TO ORDER · ZERO DEADSTOCK"}
                  </span>
                  {visuals.seasonalBadgeText ? (
                    <span
                      style={{
                        backgroundColor: visuals.palette.accent,
                        color: visuals.palette.accentForeground,
                      }}
                      className="shrink-0 px-1.5 py-0.5 text-[8px] font-bold"
                    >
                      {visuals.seasonalBadgeText}
                    </span>
                  ) : null}
                </div>

                {/* Live Navbar Preview */}
                <div
                  className={
                    visuals.navbarStyle === "floating_pill" ? "p-2.5" : ""
                  }
                >
                  <div
                    style={{
                      backgroundColor:
                        visuals.navbarStyle === "inverted_bar"
                          ? visuals.palette.ink
                          : visuals.navbarStyle === "glass_float"
                            ? `color-mix(in srgb, ${visuals.palette.bg} 82%, transparent)`
                            : visuals.palette.bg,
                      color:
                        visuals.navbarStyle === "inverted_bar"
                          ? visuals.palette.bg
                          : visuals.palette.ink,
                      borderColor: visuals.palette.border,
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 ${
                      visuals.navbarStyle === "floating_pill"
                        ? "rounded-full border shadow-sm"
                        : "border-b"
                    }`}
                  >
                    <span className="font-syne text-[11px] font-extrabold uppercase tracking-[0.22em]">
                      {draft.brandName || "KNITX"}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] opacity-80">
                      {previewViewport === "desktop" ? (
                        <>
                          <span>CORE</span>
                          <span>DROPS</span>
                          <span>ARCHIVE</span>
                        </>
                      ) : null}
                      <span>BAG (0)</span>
                    </div>
                  </div>
                </div>

                {/* Live Hero Preview with Real Photography */}
                <div className="relative h-52 overflow-hidden bg-[#0A0A0A]">
                  <img
                    src={FLAGSHIP_MEDIA.coreHoodieObsidian}
                    alt="KnitX editorial preview"
                    className="h-full w-full object-cover"
                  />
                  <div
                    style={{
                      background: `linear-gradient(to top, rgba(0,0,0,${Math.min(0.92, visuals.heroScrimOpacity / 100 + 0.25)}), rgba(0,0,0,${(visuals.heroScrimOpacity / 100) * 0.45}))`,
                    }}
                    className="absolute inset-0"
                  />
                  <div className="relative z-10 flex h-full flex-col justify-end p-4 text-white">
                    <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/75">
                      {visuals.heroTreatment.replace("_", " ")} ·{" "}
                      {visuals.heroScrimOpacity}% SCRIM
                    </span>
                    <h3
                      style={{
                        fontFamily: visuals.cssFontDisplay,
                        letterSpacing: visuals.cssTrackingDisplay,
                        textTransform:
                          visuals.headingCase === "uppercase"
                            ? "uppercase"
                            : "none",
                      }}
                      className="mt-1 text-2xl font-extrabold leading-[0.94]"
                    >
                      {draft.coreStore.title || "KNITX CORE"}
                    </h3>
                    <div className="mt-3 flex items-center gap-2">
                      <span
                        style={{
                          backgroundColor:
                            visuals.buttonStyle === "outline"
                              ? "transparent"
                              : visuals.palette.accent,
                          color:
                            visuals.buttonStyle === "outline"
                              ? "#FFFFFF"
                              : visuals.palette.accentForeground,
                          borderColor: "#FFFFFF",
                          borderRadius: visuals.cssRadius,
                          boxShadow: visuals.cssBtnShadow,
                        }}
                        className="border px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em]"
                      >
                        SHOP CORE
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Product Card + Curated Colorways */}
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: visuals.palette.muted }}
                      className="font-mono text-[9px] uppercase tracking-[0.16em]"
                    >
                      CURATED COLORWAYS
                    </span>
                    <div className="flex items-center gap-1">
                      {draft.coreStore.palette
                        .filter((c) => c.active)
                        .slice(0, 8)
                        .map((swatch) => (
                          <span
                            key={swatch.id}
                            title={swatch.name}
                            style={{ backgroundColor: swatch.hex }}
                            className="h-3.5 w-3.5 rounded-full border border-black/20"
                          />
                        ))}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: visuals.palette.surface,
                      borderColor: visuals.palette.border,
                      borderWidth: visuals.cssBorderWidth,
                      borderRadius: visuals.cssRadius,
                      boxShadow: visuals.cssCardShadow,
                    }}
                    className="grid grid-cols-12 overflow-hidden border"
                  >
                    <div
                      style={{ aspectRatio: previewCardAspect }}
                      className="col-span-5 overflow-hidden bg-black/5"
                    >
                      <img
                        src={FLAGSHIP_MEDIA.coreSweatshirtSand}
                        alt="Core Sweatshirt preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="col-span-7 flex flex-col justify-between p-3">
                      <div>
                        <span
                          style={{ color: visuals.palette.muted }}
                          className="font-mono text-[8px] uppercase tracking-[0.16em]"
                        >
                          460 GSM · {visuals.cardStyle}
                        </span>
                        <h4
                          style={{
                            fontFamily: visuals.cssFontDisplay,
                            textTransform:
                              visuals.headingCase === "uppercase"
                                ? "uppercase"
                                : "none",
                          }}
                          className="mt-1 text-sm font-bold leading-tight"
                        >
                          Heavyweight Boxy Hoodie
                        </h4>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <span className="font-mono text-[11px] font-bold">
                          ₹3,299
                        </span>
                        <span
                          style={{
                            backgroundColor: visuals.palette.ink,
                            color: visuals.palette.bg,
                            borderRadius: visuals.cssRadius,
                          }}
                          className="px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.14em]"
                        >
                          S · M · L · XL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
