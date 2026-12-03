"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  resolveThemeVisuals,
  type ResolvedThemeVisuals,
  type StorefrontConfig,
  type ThemePalette,
} from "@/lib/core-catalog";

const CONFIG_STORAGE_KEY = "knitx_storefront_config_v12";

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
  resolvedPalette: ThemePalette;
  resolvedVisuals: ResolvedThemeVisuals;
  loading: boolean;
  saving: boolean;
  updateConfig: (
    patch: Partial<StorefrontConfig>,
    adminPasscode?: string
  ) => Promise<{ ok: boolean; persistedToStudio: boolean; error?: string }>;
  resetConfig: (
    adminPasscode?: string
  ) => Promise<{ ok: boolean; persistedToStudio: boolean; error?: string }>;
  refreshConfig: () => Promise<void>;
}

const StorefrontConfigContext = createContext<
  StorefrontConfigContextValue | undefined
>(undefined);

export function StorefrontConfigProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [config, setConfig] = useState<StorefrontConfig>(
    DEFAULT_STOREFRONT_CONFIG
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const resolvedVisuals = useMemo<ResolvedThemeVisuals>(
    () => resolveThemeVisuals(config.theme, config.coreStore.collections),
    [config.theme, config.coreStore.collections]
  );

  const resolvedPalette = resolvedVisuals.palette;

  // Sync live Theme DNA CSS custom properties and data attributes to documentElement
  useEffect(() => {
    applyThemeVisualsToDocument(resolvedVisuals);
  }, [resolvedVisuals]);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "GET",
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          config?: Partial<StorefrontConfig>;
        };
        if (data.config) {
          const merged = mergeStorefrontConfigV2(
            data.config,
            DEFAULT_STOREFRONT_CONFIG
          );
          setConfig(merged);
          if (typeof window !== "undefined") {
            window.localStorage.setItem(
              CONFIG_STORAGE_KEY,
              JSON.stringify(merged)
            );
          }
          return;
        }
      }
    } catch {
      // Fall back to local cache or defaults
    }

    if (typeof window !== "undefined") {
      try {
        const cached = window.localStorage.getItem(CONFIG_STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as Partial<StorefrontConfig>;
          setConfig(mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG));
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (typeof window !== "undefined") {
        try {
          const cached = window.localStorage.getItem(CONFIG_STORAGE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached) as Partial<StorefrontConfig>;
            if (active) {
              setConfig(
                mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG)
              );
            }
          }
        } catch {
          // Ignore storage read errors
        }
      }
      await refreshConfig();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshConfig]);

  const updateConfig = useCallback(
    async (
      patch: Partial<StorefrontConfig>,
      adminPasscode?: string
    ): Promise<{ ok: boolean; persistedToStudio: boolean; error?: string }> => {
      const next = mergeStorefrontConfigV2(
        { ...config, ...patch },
        DEFAULT_STOREFRONT_CONFIG
      );
      setConfig(next);
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }

      setSaving(true);
      try {
        const res = await fetch("/api/admin/settings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(adminPasscode ? { "x-knitx-admin-code": adminPasscode } : {}),
          },
          body: JSON.stringify({ config: next }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          persistedToStudio?: boolean;
          error?: string;
        };

        if (!res.ok) {
          return {
            ok: false,
            persistedToStudio: false,
            error: data.error || "Unable to save settings.",
          };
        }

        return {
          ok: true,
          persistedToStudio: Boolean(data.persistedToStudio),
        };
      } catch {
        return { ok: true, persistedToStudio: false };
      } finally {
        setSaving(false);
      }
    },
    [config]
  );

  const resetConfig = useCallback(
    async (adminPasscode?: string) => {
      return updateConfig(DEFAULT_STOREFRONT_CONFIG, adminPasscode);
    },
    [updateConfig]
  );

  const value = useMemo<StorefrontConfigContextValue>(
    () => ({
      config,
      resolvedPalette,
      resolvedVisuals,
      loading,
      saving,
      updateConfig,
      resetConfig,
      refreshConfig,
    }),
    [
      config,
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
