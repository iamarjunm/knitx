"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_STOREFRONT_CONFIG,
  applyLaunchPhasePreset,
  hasFounderPreviewAccess,
  mergeStorefrontConfigV2,
  pickNewestStorefrontConfig,
  resolveThemeVisuals,
  type LaunchPhaseId,
  type ResolvedThemeVisuals,
  type StorefrontConfig,
  type StorefrontConfigCandidate,
  type StorefrontConfigSource,
  type ThemePalette,
} from "@/lib/core-catalog";

const CONFIG_STORAGE_KEY = "knitx_storefront_config_v12";
const PREVIEW_CODE_STORAGE_KEY = "knitx_founder_preview_code";
const PREVIEW_PHASE_STORAGE_KEY = "knitx_founder_preview_phase";
const VALID_PREVIEW_PHASES = new Set<LaunchPhaseId>([
  "phase_1_coming_soon",
  "phase_2_core_preorder",
  "phase_3_core_live",
  "phase_4_prive_glimpses",
  "phase_5_prive_live",
]);

export interface SaveStorefrontResult {
  ok: boolean;
  persistedToStudio: boolean;
  persistedToDisk?: boolean;
  studioError?: string;
  error?: string;
}

export function applyThemeVisualsToDocument(visuals: ResolvedThemeVisuals): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const { palette } = visuals;
  root.setAttribute("data-kx-theme", visuals.presetId);
  root.setAttribute("data-kx-texture", visuals.surfaceTexture);
  root.setAttribute("data-kx-card", visuals.cardStyle);
  root.setAttribute("data-kx-button", visuals.buttonStyle);
  root.setAttribute("data-kx-hero", visuals.heroTreatment);
  root.setAttribute("data-kx-typo", visuals.typographyMood);
  root.setAttribute("data-kx-navbar", visuals.navbarStyle);
  root.setAttribute("data-kx-display-font", visuals.displayFont);
  root.setAttribute("data-kx-body-font", visuals.bodyFont);
  root.setAttribute("data-kx-heading-case", visuals.headingCase);
  root.setAttribute("data-kx-scale", visuals.displayScale);
  root.setAttribute("data-kx-aspect", visuals.cardAspect);
  root.setAttribute("data-kx-border-width", visuals.borderWidth);
  root.setAttribute("data-kx-motion", visuals.motionStyle);

  root.style.setProperty("--kx-bg", palette.bg);
  root.style.setProperty("--kx-surface", palette.surface);
  root.style.setProperty("--kx-ink", palette.ink);
  root.style.setProperty("--kx-muted", palette.muted);
  root.style.setProperty("--kx-accent", palette.accent);
  root.style.setProperty("--kx-accent-fg", palette.accentForeground);
  root.style.setProperty("--kx-border", palette.border);
  root.style.setProperty("--kx-badge-bg", palette.ink);
  root.style.setProperty("--kx-grad-from", visuals.gradientFrom);
  root.style.setProperty("--kx-grad-to", visuals.gradientTo);
  root.style.setProperty("--kx-radius", visuals.cssRadius);
  root.style.setProperty("--kx-card-shadow", visuals.cssCardShadow);
  root.style.setProperty("--kx-btn-shadow", visuals.cssBtnShadow);
  root.style.setProperty("--kx-font-display", visuals.cssFontDisplay);
  root.style.setProperty("--kx-font-body", visuals.cssFontBody);
  root.style.setProperty("--kx-tracking-display", visuals.cssTrackingDisplay);
  root.style.setProperty("--kx-display-scale", visuals.cssDisplayScale);
  root.style.setProperty("--kx-card-aspect", visuals.cssCardAspect);
  root.style.setProperty("--kx-border-width", visuals.cssBorderWidth);
  root.style.setProperty("--kx-hero-scrim", visuals.cssHeroScrim);
  root.style.setProperty("--kx-texture-opacity", visuals.cssTextureOpacity);
  root.style.setProperty("--kx-announcement-bg", visuals.announcementBg);
  root.style.setProperty("--kx-announcement-ink", visuals.announcementInk);
}

interface StorefrontConfigContextValue {
  config: StorefrontConfig;
  rawConfig: StorefrontConfig;
  previewPhaseOverride: LaunchPhaseId | "public" | null;
  setPreviewPhaseOverride: (phase: LaunchPhaseId | "public" | null) => void;
  resolvedPalette: ThemePalette;
  resolvedVisuals: ResolvedThemeVisuals;
  loading: boolean;
  saving: boolean;
  updateConfig: (
    patch: Partial<StorefrontConfig>,
    adminPasscode?: string
  ) => Promise<SaveStorefrontResult>;
  resetConfig: (adminPasscode?: string) => Promise<SaveStorefrontResult>;
  refreshConfig: () => Promise<void>;
}

const StorefrontConfigContext = createContext<
  StorefrontConfigContextValue | undefined
>(undefined);

function readCachedLocalConfig(): StorefrontConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StorefrontConfig>;
    return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
  } catch {
    return null;
  }
}

function writeCachedLocalConfig(cfg: StorefrontConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

export function StorefrontConfigProvider({
  children,
  initialConfig,
  initialSource,
}: {
  children: React.ReactNode;
  initialConfig?: StorefrontConfig;
  initialSource?: StorefrontConfigSource;
}) {
  const resolvedInitialConfig = useMemo<StorefrontConfig>(
    () =>
      initialConfig
        ? mergeStorefrontConfigV2(initialConfig, DEFAULT_STOREFRONT_CONFIG)
        : DEFAULT_STOREFRONT_CONFIG,
    [initialConfig]
  );
  const hasAuthoritativeServerConfig = Boolean(
    initialConfig && initialSource && initialSource !== "default"
  );
  const hasAuthoritativeRef = useRef<boolean>(hasAuthoritativeServerConfig);

  const [config, setConfig] = useState<StorefrontConfig>(resolvedInitialConfig);
  const [previewPhaseOverride, setPreviewPhaseOverrideState] = useState<
    LaunchPhaseId | "public" | null
  >(null);
  const configRef = useRef<StorefrontConfig>(resolvedInitialConfig);
  const [loading, setLoading] = useState<boolean>(!hasAuthoritativeServerConfig);
  const [saving, setSaving] = useState<boolean>(false);

  const setPreviewPhaseOverride = useCallback(
    (phase: LaunchPhaseId | "public" | null) => {
      setPreviewPhaseOverrideState(phase);
      if (typeof window !== "undefined") {
        try {
          if (phase && phase !== "public") {
            window.sessionStorage.setItem(PREVIEW_PHASE_STORAGE_KEY, phase);
          } else {
            window.sessionStorage.removeItem(PREVIEW_PHASE_STORAGE_KEY);
          }
        } catch {
          // Ignore storage access errors
        }
      }
    },
    []
  );

  const effectiveConfig = useMemo<StorefrontConfig>(() => {
    if (previewPhaseOverride && previewPhaseOverride !== "public") {
      return applyLaunchPhasePreset(config, previewPhaseOverride);
    }
    return config;
  }, [config, previewPhaseOverride]);

  const commitLocalState = useCallback((next: StorefrontConfig) => {
    configRef.current = next;
    applyThemeVisualsToDocument(
      resolveThemeVisuals(next.theme, next.coreStore.collections)
    );
    setConfig(next);
    writeCachedLocalConfig(next);
  }, []);

  const resolvedVisuals = useMemo<ResolvedThemeVisuals>(
    () =>
      resolveThemeVisuals(
        effectiveConfig.theme,
        effectiveConfig.coreStore.collections
      ),
    [effectiveConfig.theme, effectiveConfig.coreStore.collections]
  );

  const resolvedPalette = resolvedVisuals.palette;

  // Sync live Theme DNA CSS custom properties and data attributes to documentElement
  useEffect(() => {
    applyThemeVisualsToDocument(resolvedVisuals);
  }, [resolvedVisuals]);

  const refreshConfig = useCallback(async () => {
    const localCached = readCachedLocalConfig();

    const fetchOnce = async (): Promise<{
      config: Partial<StorefrontConfig>;
      source?: StorefrontConfigSource;
    } | null> => {
      const controller = new AbortController();
      const timer =
        typeof window !== "undefined"
          ? window.setTimeout(() => controller.abort(), 8000)
          : null;
      try {
        const res = await fetch("/api/admin/settings", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return null;
        return (await res.json()) as {
          config?: Partial<StorefrontConfig>;
          source?: StorefrontConfigSource;
        } as {
          config: Partial<StorefrontConfig>;
          source?: StorefrontConfigSource;
        };
      } catch {
        return null;
      } finally {
        if (timer !== null) {
          window.clearTimeout(timer);
        }
      }
    };

    try {
      let data = await fetchOnce();
      if (!data?.config) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        data = await fetchOnce();
      }

      if (data?.config) {
        const serverMerged = mergeStorefrontConfigV2(
          data.config,
          DEFAULT_STOREFRONT_CONFIG
        );
        const serverSource: StorefrontConfigSource =
          data.source ||
          (serverMerged.configUpdatedAt > 0 ? "studio" : "default");

        // Never overwrite an authoritative server/local config with an unstamped default fallback
        if (serverSource === "default") {
          if (hasAuthoritativeRef.current) {
            return;
          }
          if (localCached) {
            commitLocalState(localCached);
            return;
          }
        }

        const candidates: Array<StorefrontConfigCandidate<StorefrontConfig>> = [
          { config: serverMerged, source: serverSource },
        ];
        if (hasAuthoritativeRef.current) {
          candidates.push({ config: configRef.current, source: "studio" });
        }
        if (localCached) {
          candidates.push({ config: localCached, source: "memory" });
        }

        const newest = pickNewestStorefrontConfig(...candidates);
        if (serverSource !== "default") {
          hasAuthoritativeRef.current = true;
        }
        commitLocalState(newest.config);
        return;
      }
    } catch {
      // Fall back to current authoritative state or local cache
    }

    if (!hasAuthoritativeRef.current && localCached) {
      commitLocalState(localCached);
    }
  }, [commitLocalState]);

  useEffect(() => {
    let active = true;
    (async () => {
      const localCached = readCachedLocalConfig();
      if (!hasAuthoritativeRef.current && localCached && active) {
        configRef.current = localCached;
        setConfig(localCached);
      }
      await refreshConfig();
      if (active && typeof window !== "undefined") {
        try {
          const params = new URLSearchParams(window.location.search);
          const queryCode = params.get("preview");
          const storedCode = window.sessionStorage.getItem(
            PREVIEW_CODE_STORAGE_KEY
          );
          const storedPhase = window.sessionStorage.getItem(
            PREVIEW_PHASE_STORAGE_KEY
          ) as LaunchPhaseId | null;
          if (
            storedPhase &&
            VALID_PREVIEW_PHASES.has(storedPhase) &&
            hasFounderPreviewAccess(
              configRef.current.previewAccess,
              queryCode,
              storedCode,
              null
            )
          ) {
            setPreviewPhaseOverrideState(storedPhase);
          }
        } catch {
          // Ignore storage access errors
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshConfig]);

  const persistConfig = useCallback(
    async (
      nextBase: StorefrontConfig,
      adminPasscode?: string,
      isReset = false
    ): Promise<SaveStorefrontResult> => {
      const prevTs = Number.isFinite(configRef.current.configUpdatedAt)
        ? configRef.current.configUpdatedAt
        : 0;
      const stamped: StorefrontConfig = {
        ...nextBase,
        configUpdatedAt: Math.max(Date.now(), prevTs + 1),
      };
      commitLocalState(stamped);

      setSaving(true);
      try {
        const res = await fetch("/api/admin/settings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(adminPasscode ? { "x-knitx-admin-code": adminPasscode } : {}),
          },
          body: JSON.stringify(
            isReset ? { reset: true, config: stamped } : { config: stamped }
          ),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          config?: Partial<StorefrontConfig>;
          persistedToStudio?: boolean;
          persistedToDisk?: boolean;
          studioError?: string;
          error?: string;
        };

        if (!res.ok || data.ok === false) {
          return {
            ok: false,
            persistedToStudio: false,
            persistedToDisk: Boolean(data.persistedToDisk),
            studioError: data.studioError,
            error: data.error || "Unable to save settings.",
          };
        }

        if (data.config) {
          const authoritative = mergeStorefrontConfigV2(
            data.config,
            DEFAULT_STOREFRONT_CONFIG
          );
          commitLocalState(authoritative);
        }

        return {
          ok: true,
          persistedToStudio: Boolean(data.persistedToStudio),
          persistedToDisk: Boolean(data.persistedToDisk),
          studioError: data.studioError,
        };
      } catch (err) {
        return {
          ok: false,
          persistedToStudio: false,
          persistedToDisk: false,
          error:
            err instanceof Error
              ? err.message
              : "Network error while persisting settings.",
        };
      } finally {
        setSaving(false);
      }
    },
    [commitLocalState]
  );

  const updateConfig = useCallback(
    async (
      patch: Partial<StorefrontConfig>,
      adminPasscode?: string
    ): Promise<SaveStorefrontResult> => {
      const merged = mergeStorefrontConfigV2(
        { ...configRef.current, ...patch },
        DEFAULT_STOREFRONT_CONFIG
      );
      return persistConfig(merged, adminPasscode, false);
    },
    [persistConfig]
  );

  const resetConfig = useCallback(
    async (adminPasscode?: string): Promise<SaveStorefrontResult> => {
      const freshDefault = mergeStorefrontConfigV2(
        DEFAULT_STOREFRONT_CONFIG,
        DEFAULT_STOREFRONT_CONFIG
      );
      return persistConfig(freshDefault, adminPasscode, true);
    },
    [persistConfig]
  );

  const value = useMemo<StorefrontConfigContextValue>(
    () => ({
      config: effectiveConfig,
      rawConfig: config,
      previewPhaseOverride,
      setPreviewPhaseOverride,
      resolvedPalette,
      resolvedVisuals,
      loading,
      saving,
      updateConfig,
      resetConfig,
      refreshConfig,
    }),
    [
      effectiveConfig,
      config,
      previewPhaseOverride,
      setPreviewPhaseOverride,
      resolvedPalette,
      resolvedVisuals,
      loading,
      saving,
      updateConfig,
      resetConfig,
      refreshConfig,
    ]
  );

  return (
    <StorefrontConfigContext.Provider value={value}>
      {children}
    </StorefrontConfigContext.Provider>
  );
}

export function useStorefrontConfig(): StorefrontConfigContextValue {
  const ctx = useContext(StorefrontConfigContext);
  if (!ctx) {
    throw new Error(
      "useStorefrontConfig must be used within a StorefrontConfigProvider"
    );
  }
  return ctx;
}
