"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import AmbientThemeOverlay from "@/components/AmbientThemeOverlay";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import ComingSoonGateView from "@/components/ComingSoonGateView";
import FounderPreviewBar from "@/components/FounderPreviewBar";
import KnitxOpeningCurtain from "@/components/flagship/KnitxOpeningCurtain";
import KnitxConciergeChat from "@/components/flagship/KnitxConciergeChat";
import StorefrontSearchModal from "@/components/flagship/StorefrontSearchModal";
import { ScrollProgressRail } from "@/components/flagship/KineticMotionPrimitives";
import {
  HOUSE_NAV_KEYS,
  PRIVE_PAGE_KEYS,
  hasFounderPreviewAccess,
  isPriveRouteKey,
  resolveEffectiveGate,
  type LaunchPhaseId,
  type ManagedPageKey,
} from "@/lib/core-catalog";
import { cn } from "@/lib/utils";

interface NavItem {
  key: Exclude<ManagedPageKey, "home">;
  href: string;
  label: string;
  num: string;
  badge?: string;
}

const PAGE_META: Record<
  Exclude<ManagedPageKey, "home">,
  { href: string; label: string }
> = {
  core: { href: "/core", label: "CORE" },
  prive: { href: "/prive", label: "PRIVÉ" },
  drops: { href: "/drops", label: "DROPS" },
  archive: { href: "/archive", label: "ARCHIVE" },
  vote: { href: "/vote", label: "VOTE" },
  submit: { href: "/submit", label: "SUBMIT" },
  atelier: { href: "/atelier", label: "ATELIER" },
};

function resolvePageKeyFromPath(normalizedPath: string): ManagedPageKey | null {
  if (
    normalizedPath === "/" ||
    normalizedPath === "/index" ||
    normalizedPath === "/index.html"
  ) {
    return "home";
  }
  if (normalizedPath === "/core" || normalizedPath.startsWith("/core/")) {
    return "core";
  }
  if (normalizedPath === "/prive" || normalizedPath.startsWith("/prive/")) {
    return "prive";
  }
  if (
    normalizedPath === "/drops" ||
    normalizedPath.startsWith("/drops/") ||
    normalizedPath.startsWith("/product/")
  ) {
    return "drops";
  }
  if (
    normalizedPath === "/archive" ||
    normalizedPath.startsWith("/archive/")
  ) {
    return "archive";
  }
  if (normalizedPath === "/vote" || normalizedPath.startsWith("/vote/")) {
    return "vote";
  }
  if (normalizedPath === "/submit" || normalizedPath.startsWith("/submit/")) {
    return "submit";
  }
  if (
    normalizedPath === "/atelier" ||
    normalizedPath.startsWith("/atelier/")
  ) {
    return "atelier";
  }
  return null;
}

function isChromeBypassPath(pathname: string): boolean {
  if (!pathname) return false;
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/studio" ||
    pathname.startsWith("/studio/")
  ) {
    return true;
  }
  return /^\/v([2-9]|1[0-2])(\/|$)/.test(pathname);
}

const PREVIEW_SESSION_KEY = "knitx_founder_preview_code";
const PREVIEW_PHASE_SESSION_KEY = "knitx_founder_preview_phase";
const VALID_PREVIEW_PHASES = new Set<LaunchPhaseId>([
  "phase_1_coming_soon",
  "phase_2_core_preorder",
  "phase_3_core_live",
  "phase_4_prive_glimpses",
  "phase_5_prive_live",
]);

export default function FlagshipShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, setAuthModalOpen, logout, authNotice, clearAuthNotice } =
    useAuth();
  const { cartCount, setCartOpen } = useVault();
  const {
    config,
    rawConfig,
    previewPhaseOverride,
    setPreviewPhaseOverride,
    resolvedPalette,
    resolvedVisuals,
    loading,
  } = useStorefrontConfig();

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"core" | "prive" | null>(
    null
  );
  const dropdownCloseTimerRef = useRef<number | null>(null);
  const [gateBypassed, setGateBypassed] = useState(false);

  const openMenu = (key: "core" | "prive") => {
    if (dropdownCloseTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(dropdownCloseTimerRef.current);
      dropdownCloseTimerRef.current = null;
    }
    setOpenDropdown(key);
  };

  const scheduleCloseMenu = () => {
    if (typeof window === "undefined") return;
    if (dropdownCloseTimerRef.current !== null) {
      window.clearTimeout(dropdownCloseTimerRef.current);
    }
    dropdownCloseTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
      dropdownCloseTimerRef.current = null;
    }, 140);
  };

  const closeMenuImmediately = () => {
    if (dropdownCloseTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(dropdownCloseTimerRef.current);
      dropdownCloseTimerRef.current = null;
    }
    setOpenDropdown(null);
  };

  const dispatchCoreFilter = (detail: {
    category?: string;
    season?: "all" | "summer" | "winter" | "forever";
  }) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("knitx:core-filter", { detail }));
    }
  };
  const [previewQueryCode, setPreviewQueryCode] = useState<string | null>(null);
  const [previewSessionCode, setPreviewSessionCode] = useState<string | null>(
    null
  );
  const [previewDismissed, setPreviewDismissed] = useState(false);

  const bypassChrome = isChromeBypassPath(pathname);
  const normalizedPath =
    (pathname || "/").split("?")[0].replace(/\/+$/, "") || "/";
  const isHome =
    normalizedPath === "/" ||
    normalizedPath === "/index" ||
    normalizedPath === "/index.html";
  const currentPageKey = resolvePageKeyFromPath(normalizedPath);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      if (window.sessionStorage.getItem("knitx_gate_bypass_v2") === "1") {
        setGateBypassed(true);
      }
      const params = new URLSearchParams(window.location.search);
      const queryPreview = params.get("preview");
      if (queryPreview && queryPreview.trim()) {
        const cleaned = queryPreview.trim();
        setPreviewQueryCode(cleaned);
        setPreviewDismissed(false);
        window.sessionStorage.setItem(PREVIEW_SESSION_KEY, cleaned);
      }
      const storedPreview = window.sessionStorage.getItem(PREVIEW_SESSION_KEY);
      if (storedPreview && storedPreview.trim()) {
        setPreviewSessionCode(storedPreview.trim());
      }
    }
  }, [pathname]);

  const previewAuthorized =
    !bypassChrome &&
    mounted &&
    !previewDismissed &&
    hasFounderPreviewAccess(
      rawConfig.previewAccess,
      previewQueryCode,
      previewSessionCode,
      user?.email
    );

  useEffect(() => {
    if (!mounted || loading || bypassChrome || typeof window === "undefined") {
      return;
    }
    if (previewAuthorized) {
      if (previewPhaseOverride === null) {
        const storedPhase = window.sessionStorage.getItem(
          PREVIEW_PHASE_SESSION_KEY
        ) as LaunchPhaseId | null;
        if (storedPhase && VALID_PREVIEW_PHASES.has(storedPhase)) {
          setPreviewPhaseOverride(storedPhase);
        }
      }
    } else if (previewPhaseOverride !== null) {
      setPreviewPhaseOverride(null);
    }
  }, [
    mounted,
    loading,
    bypassChrome,
    previewAuthorized,
    previewPhaseOverride,
    setPreviewPhaseOverride,
  ]);

  const handleExitPreview = () => {
    setPreviewDismissed(true);
    setPreviewQueryCode(null);
    setPreviewSessionCode(null);
    setPreviewPhaseOverride(null);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
      window.sessionStorage.removeItem(PREVIEW_PHASE_SESSION_KEY);
      const url = new URL(window.location.href);
      if (url.searchParams.has("preview")) {
        url.searchParams.delete("preview");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    }
  };

  useEffect(() => {
    if (bypassChrome) return;
    if (!isHome) {
      setScrolled(true);
      return;
    }

    const handleScroll = () => {
      const y =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;
      setScrolled(y > 36);
    };

    handleScroll();
    const rafId = window.requestAnimationFrame(handleScroll);
    const settleTimer = window.setTimeout(handleScroll, 120);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pageshow", handleScroll);
    window.addEventListener("load", handleScroll);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pageshow", handleScroll);
      window.removeEventListener("load", handleScroll);
    };
  }, [isHome, bypassChrome]);

  useEffect(() => {
    setDrawerOpen(false);
    closeMenuImmediately();
  }, [pathname]);

  useEffect(() => {
    if (!openDropdown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenuImmediately();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openDropdown]);

  useEffect(() => {
    return () => {
      if (dropdownCloseTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(dropdownCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  const coreSubBrandEnabled =
    config.subBrands?.core?.enabled !== false && config.coreEnabled !== false;
  const priveSubBrandEnabled = config.subBrands?.prive?.enabled !== false;

  const isPriveChrome =
    priveSubBrandEnabled && isPriveRouteKey(currentPageKey);

  const navItems = useMemo<NavItem[]>(() => {
    const order = config.siteAccess?.navOrder || [
      "core",
      "prive",
      "drops",
      "archive",
      "vote",
      "submit",
      "atelier",
    ];
    const allowedSet = new Set<string>(
      isPriveChrome ? PRIVE_PAGE_KEYS : HOUSE_NAV_KEYS
    );
    const items: NavItem[] = [];

    const appendKey = (key: Exclude<ManagedPageKey, "home">) => {
      if (!allowedSet.has(key)) return;
      if (
        key === "core" &&
        (!coreSubBrandEnabled || config.subBrands?.core?.showInNav === false)
      ) {
        return;
      }
      if (
        key === "prive" &&
        (!priveSubBrandEnabled || config.subBrands?.prive?.showInNav === false)
      ) {
        return;
      }
      const meta = PAGE_META[key];
      if (!meta) return;
      const pageGate = config.siteAccess?.pages?.[key];
      if (key === "prive") {
        const priveStatus =
          config.subBrands?.prive?.status || pageGate?.status || "coming_soon_undated";
        if (priveStatus === "hidden") return;
      } else if (pageGate?.status === "hidden") {
        return;
      }

      const label =
        isPriveChrome && key === "prive"
          ? "SALON"
          : key === "core"
            ? config.subBrands?.core?.navLabel?.trim() || meta.label
            : key === "prive"
              ? config.subBrands?.prive?.navLabel?.trim() || meta.label
              : meta.label;

      const customBadge = pageGate?.navBadge?.trim();
      const badge =
        customBadge && customBadge.toUpperCase() !== label.toUpperCase()
          ? customBadge
          : undefined;

      items.push({
        key,
        href: meta.href,
        label,
        num: String(items.length + 1).padStart(2, "0"),
        badge,
      });
    };

    for (let i = 0; i < order.length; i += 1) {
      const key = order[i];
      if (key === "home") continue;
      appendKey(key);
    }

    // Ensure required keys from the active house/privé set appear even if omitted from older saved navOrder
    const requiredList = isPriveChrome ? PRIVE_PAGE_KEYS : HOUSE_NAV_KEYS;
    for (const key of requiredList) {
      if (!items.some((item) => item.key === key)) {
        appendKey(key);
      }
    }

    return items;
  }, [
    isPriveChrome,
    config.siteAccess,
    config.subBrands,
    coreSubBrandEnabled,
    priveSubBrandEnabled,
  ]);

  const activeGate = useMemo(() => {
    if (bypassChrome) return null;
    if (mounted && gateBypassed) return null;
    return resolveEffectiveGate(
      config.siteAccess,
      config.subBrands,
      config.coreEnabled !== false,
      currentPageKey
    );
  }, [
    bypassChrome,
    mounted,
    gateBypassed,
    config.siteAccess,
    config.subBrands,
    config.coreEnabled,
    currentPageKey,
  ]);

  useEffect(() => {
    if (bypassChrome || activeGate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bypassChrome, activeGate]);

  const navCoreCategories = useMemo<string[]>(() => {
    const cats = config.coreStore?.categories;
    if (Array.isArray(cats) && cats.length > 0) {
      return cats.slice(0, 6);
    }
    return ["Hoodie", "Sweatshirt", "Jogger", "Tee", "Cap", "Sock"];
  }, [config.coreStore?.categories]);
  const navGsmRange = config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";

  if (bypassChrome) {
    return <>{children}</>;
  }

  const privePalette = config.subBrands?.prive?.palette;
  const shellPalette = isPriveChrome
    ? {
        bg: privePalette?.bg || "#070709",
        surface: privePalette?.surface || "#111114",
        ink: privePalette?.ink || "#F5F0E8",
        muted: privePalette?.muted || "#9D9589",
        accent: privePalette?.accent || "#C9A96E",
        accentForeground: privePalette?.accentForeground || "#070709",
        border: privePalette?.border || "#262320",
      }
    : resolvedPalette;

  const brandName = isPriveChrome
    ? config.subBrands?.prive?.name?.trim() || "KNITX PRIVÉ"
    : (config.brandName || "KNITX").trim() || "KNITX";
  const accentColor = shellPalette.accent || config.accentColor || "#E11D2E";
  const navbarStyle = isPriveChrome
    ? "solid_minimal"
    : resolvedVisuals.navbarStyle || "glass_float";
  const announcementBg = isPriveChrome
    ? shellPalette.surface
    : resolvedVisuals.announcementBg || shellPalette.ink;
  const announcementInk = isPriveChrome
    ? shellPalette.ink
    : resolvedVisuals.announcementInk || shellPalette.bg;
  const seasonalBadge = (
    resolvedVisuals.seasonalBadgeText ||
    config.theme?.seasonalBadgeText ||
    ""
  ).trim();
  const promoEnabled = Boolean(
    config.engagement?.promoBannerEnabled &&
      config.engagement?.promoBannerText?.trim()
  );
  const announcementText = promoEnabled
    ? config.engagement.promoBannerText.trim()
    : config.announcementEnabled
      ? config.announcementText.trim()
      : "";
  const promoCode =
    promoEnabled && config.engagement?.promoCode?.trim()
      ? config.engagement.promoCode.trim()
      : "";

  const showAnnouncement =
    mounted &&
    (announcementText.length > 0 || seasonalBadge.length > 0);
  const headerOffset = showAnnouncement ? "92px" : "60px";
  const isTransparent =
    isHome &&
    !(mounted && scrolled) &&
    navbarStyle !== "inverted_bar" &&
    navbarStyle !== "floating_pill";
  const isInvertedNav = !isTransparent && navbarStyle === "inverted_bar";
  const isFloatingPillNav = navbarStyle === "floating_pill";
  const showUser = mounted ? user : null;
  const showCartCount = mounted ? cartCount : 0;
  const memberFirstName = showUser
    ? showUser.displayName.trim().split(/\s+/)[0] || "MEMBER"
    : null;
  const memberInitials = showUser
    ? (showUser.displayName || showUser.email || "KX")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase() || "KX"
    : "KX";

  return (
    <>
      {!loading ? (
        activeGate ? (
          <>
            <AnalyticsTracker />
            <ComingSoonGateView
              gate={activeGate.gate}
              pageKey={activeGate.pageKey}
              onBypassGranted={() => setGateBypassed(true)}
            />
            {previewAuthorized ? (
              <FounderPreviewBar onExitPreview={handleExitPreview} />
            ) : null}
          </>
        ) : (
          <div
            style={
              {
                backgroundColor: shellPalette.bg,
                color: shellPalette.ink,
                "--kx-header-offset": headerOffset,
              } as React.CSSProperties
            }
            className="kx-surface-texture min-h-screen selection:bg-[var(--kx-ink,#0A0A0A)] selection:text-[var(--kx-bg,#FFFFFF)]"
          >
      <AnalyticsTracker />
      {mounted ? (
        <>
          <ScrollProgressRail
            accentColor={isPriveChrome ? "#C9A96E" : accentColor}
          />
          <AmbientThemeOverlay
            effect={resolvedVisuals.ambientEffect || "none"}
            intensity={resolvedVisuals.ambientIntensity || "subtle"}
            accentColor={accentColor}
            particleSpeed={resolvedVisuals.particleSpeed}
            particleOpacity={resolvedVisuals.particleOpacity}
          />
        </>
      ) : null}

      {/* Optional Live 32px Top Announcement & Seasonal Strip */}
      {showAnnouncement ? (
        <div
          id="kx-announcement-bar"
          role="region"
          aria-label="Storefront announcement"
          style={{
            backgroundColor: announcementBg,
            color: announcementInk,
          }}
          className="fixed inset-x-0 top-0 z-50 flex h-8 items-center justify-center px-4"
        >
          <div className="flex max-w-[1600px] items-center gap-2.5 overflow-hidden">
            <span
              aria-hidden="true"
              style={{ backgroundColor: accentColor }}
              className="h-1.5 w-1.5 shrink-0"
            />
            {seasonalBadge ? (
              <span
                style={{
                  backgroundColor: accentColor,
                  color: shellPalette.accentForeground,
                }}
                className="shrink-0 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em]"
              >
                {seasonalBadge}
              </span>
            ) : null}
            {announcementText ? (
              <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.2em]">
                {announcementText}
              </p>
            ) : null}
            {promoCode ? (
              <span className="hidden shrink-0 border border-current/25 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] sm:inline-block">
                {promoCode}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Ultra-Crisp Flagship Header — Adapts to Theme DNA navbarStyle */}
      <header
        style={
          isFloatingPillNav
            ? undefined
            : isInvertedNav
              ? {
                  backgroundColor: shellPalette.ink,
                  color: shellPalette.bg,
                  borderColor: shellPalette.border,
                }
              : !isTransparent
                ? {
                    backgroundColor:
                      navbarStyle === "glass_float"
                        ? `color-mix(in srgb, ${shellPalette.bg} 82%, transparent)`
                        : shellPalette.bg,
                    color: shellPalette.ink,
                    borderColor: shellPalette.border,
                  }
                : undefined
        }
        className={cn(
          "fixed inset-x-0 z-40 transition-[background-color,border-color,color,backdrop-filter,padding] duration-300",
          showAnnouncement ? "top-8" : "top-0",
          isFloatingPillNav
            ? "pointer-events-none px-3 pt-2.5 sm:px-6"
            : isTransparent
              ? "h-[60px] border-b border-transparent bg-gradient-to-b from-black/45 via-black/15 to-transparent text-white"
              : navbarStyle === "solid_minimal"
                ? "h-[60px] border-b"
                : "h-[60px] border-b backdrop-blur-md"
        )}
      >
        <div
          style={
            isFloatingPillNav
              ? {
                  backgroundColor:
                    isHome && !(mounted && scrolled)
                      ? "rgba(12, 12, 14, 0.72)"
                      : `color-mix(in srgb, ${shellPalette.bg} 88%, transparent)`,
                  color:
                    isHome && !(mounted && scrolled)
                      ? "#FFFFFF"
                      : shellPalette.ink,
                  borderColor:
                    isHome && !(mounted && scrolled)
                      ? "rgba(255, 255, 255, 0.18)"
                      : shellPalette.border,
                }
              : undefined
          }
          className={cn(
            "mx-auto flex items-center justify-between",
            isFloatingPillNav
              ? "pointer-events-auto h-[52px] max-w-[1440px] rounded-full border px-5 shadow-[0_12px_36px_rgba(0,0,0,0.14)] backdrop-blur-md sm:px-7"
              : "h-full max-w-[1600px] px-4 sm:px-8"
          )}
        >
          {/* Left: Bold Geometric Wordmark + Optional Privé <-> Core Sub-Brand Switch */}
          <div className="flex items-center gap-3">
            <Link
              href={isPriveChrome ? "/prive" : "/"}
              style={
                isInvertedNav
                  ? { color: shellPalette.bg }
                  : !isTransparent && !isFloatingPillNav
                    ? { color: shellPalette.ink }
                    : undefined
              }
              className={cn(
                "group inline-flex items-center gap-2.5 transition-colors",
                isTransparent ? "text-white" : ""
              )}
            >
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: isInvertedNav
                    ? shellPalette.bg
                    : accentColor,
                }}
                className="h-1.5 w-1.5 transition-transform duration-300 group-hover:scale-125"
              />
              <span
                className={
                  isPriveChrome
                    ? "font-editorial text-[20px] italic font-normal tracking-[0.06em]"
                    : "font-syne text-[16px] font-extrabold uppercase tracking-[0.26em]"
                }
              >
                {brandName}
              </span>
            </Link>

            {isPriveChrome ? (
              <Link
                href={coreSubBrandEnabled ? "/core" : "/"}
                style={{
                  borderColor: shellPalette.border,
                  color: shellPalette.muted,
                }}
                className="hidden items-center gap-1 border px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-current hover:text-current sm:inline-flex"
              >
                <span>{coreSubBrandEnabled ? "← KNITX CORE" : "← KNITX"}</span>
              </Link>
            ) : null}
          </div>

          {/* Center: Desktop Primary Navigation */}
          <nav
            id="kx-nav"
            aria-label="Primary navigation"
            className="hidden h-full items-center gap-7 md:flex lg:gap-9"
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const pillDarkHero =
                isFloatingPillNav &&
                isHome &&
                !(mounted && scrolled);
              const hasDropdown = item.key === "core" || item.key === "prive";
              const isDropdownOpen = hasDropdown && openDropdown === item.key;

              const linkNode = (
                <Link
                  href={item.href}
                  data-page-key={item.key}
                  onClick={closeMenuImmediately}
                  style={
                    isInvertedNav
                      ? {
                          color: isActive || isDropdownOpen
                            ? shellPalette.bg
                            : `color-mix(in srgb, ${shellPalette.bg} 68%, transparent)`,
                        }
                      : !isTransparent && !pillDarkHero
                        ? {
                            color: isActive || isDropdownOpen
                              ? shellPalette.ink
                              : shellPalette.muted,
                          }
                        : undefined
                  }
                  className={cn(
                    "relative flex h-full items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-200",
                    isTransparent || pillDarkHero
                      ? isActive || isDropdownOpen
                        ? "text-white"
                        : "text-white/80 hover:text-white"
                      : "hover:opacity-75"
                  )}
                >
                  <span>{item.label}</span>
                  {hasDropdown ? (
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-3 w-3 opacity-70 transition-transform duration-200",
                        isDropdownOpen ? "rotate-180 opacity-100" : ""
                      )}
                    />
                  ) : null}
                  {!isPriveChrome &&
                  item.key === "prive" &&
                  (config.subBrands?.prive?.status ||
                    config.siteAccess?.pages?.prive?.status ||
                    "coming_soon_undated") !== "live" &&
                  !item.badge ? (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#C9A96E]"
                    />
                  ) : null}
                  {item.badge ? (
                    <span
                      style={{
                        backgroundColor:
                          isTransparent || pillDarkHero
                            ? "rgba(255,255,255,0.16)"
                            : isInvertedNav
                              ? "rgba(255,255,255,0.12)"
                              : shellPalette.surface,
                        color:
                          isTransparent || pillDarkHero
                            ? "#FFFFFF"
                            : isInvertedNav
                              ? shellPalette.bg
                              : shellPalette.ink,
                        borderColor:
                          isTransparent || pillDarkHero
                            ? "rgba(255,255,255,0.25)"
                            : shellPalette.border,
                      }}
                      className="border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em]"
                    >
                      {item.badge}
                    </span>
                  ) : null}
                  {isActive ? (
                    <motion.span
                      layoutId="flagship-nav-line"
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      style={
                        isInvertedNav
                          ? { backgroundColor: shellPalette.bg }
                          : !isTransparent && !pillDarkHero
                            ? { backgroundColor: shellPalette.ink }
                            : undefined
                      }
                      className={cn(
                        "absolute inset-x-0 bottom-0 h-[2px]",
                        isTransparent || pillDarkHero ? "bg-white" : ""
                      )}
                    />
                  ) : null}
                </Link>
              );

              if (!hasDropdown) {
                return <React.Fragment key={item.key}>{linkNode}</React.Fragment>;
              }

              return (
                <div
                  key={item.key}
                  onMouseEnter={() =>
                    openMenu(item.key === "core" ? "core" : "prive")
                  }
                  onMouseLeave={scheduleCloseMenu}
                  className="flex h-full items-center"
                >
                  {linkNode}
                </div>
              );
            })}
          </nav>

          {/* Right: Search, Account (Mobile + Desktop), Bag & Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-5">
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search KNITX catalog"
              title="Search (Ctrl+K)"
              className={cn(
                "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors",
                isTransparent
                  ? "text-white hover:bg-white/15"
                  : "hover:opacity-70"
              )}
            >
              <Search className="h-4 w-4 stroke-[1.9]" />
            </button>

            {showUser ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/account"
                  aria-label={`Signed in as ${showUser.displayName}. Open Account`}
                  style={{
                    borderColor: isTransparent
                      ? "rgba(255,255,255,0.35)"
                      : shellPalette.border,
                    backgroundColor: isTransparent
                      ? "rgba(10,10,10,0.45)"
                      : shellPalette.surface,
                    color: isTransparent ? "#FFFFFF" : shellPalette.ink,
                  }}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-full border pl-1 pr-1 sm:pr-3 transition-opacity hover:opacity-85",
                    pathname === "/account" || pathname === "/profile"
                      ? "ring-1 ring-current/40"
                      : ""
                  )}
                >
                  <span className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A0A0A] font-mono text-[10px] font-bold text-white uppercase">
                    {showUser.photoURL ? (
                      <img
                        src={showUser.photoURL}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      memberInitials
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-white"
                    />
                  </span>
                  <span className="hidden max-w-[104px] truncate font-sans text-[11px] font-semibold uppercase tracking-[0.14em] sm:inline">
                    {memberFirstName}
                  </span>
                </Link>
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden sm:inline",
                    isTransparent ? "text-white/35" : "opacity-30"
                  )}
                >
                  ·
                </span>
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() => logout()}
                  className={cn(
                    "hidden cursor-pointer font-sans text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors sm:inline-flex",
                    isTransparent
                      ? "text-white/75 hover:text-white"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  SIGN OUT
                </button>
              </div>
            ) : (
              <button
                suppressHydrationWarning
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center rounded-full border px-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors sm:h-auto sm:rounded-none sm:border-0 sm:px-0 sm:text-[11px] sm:tracking-[0.16em]",
                  isTransparent
                    ? "border-white/35 bg-black/30 text-white hover:bg-white hover:text-[#0A0A0A] sm:bg-transparent sm:hover:bg-transparent sm:hover:text-white/75"
                    : "border-current/25 hover:opacity-70"
                )}
              >
                <span className="sm:hidden">SIGN IN</span>
                <span className="hidden sm:inline">ACCOUNT</span>
              </button>
            )}

            <button
              suppressHydrationWarning
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${showCartCount} items`}
              className={cn(
                "inline-flex min-h-[40px] cursor-pointer items-center gap-1 px-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors sm:px-0",
                isTransparent
                  ? "text-white hover:text-white/75"
                  : "hover:opacity-70"
              )}
            >
              <span>BAG</span>
              <span
                className={cn(
                  "font-mono text-[11px] tabular-nums",
                  isTransparent ? "text-white/80" : "opacity-65"
                )}
              >
                ({showCartCount})
              </span>
            </button>

            <button
              suppressHydrationWarning
              type="button"
              onClick={() => setDrawerOpen((open) => !open)}
              aria-label={
                drawerOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={drawerOpen}
              className={cn(
                "-mr-2 inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center transition-colors md:hidden",
                isTransparent
                  ? "text-white hover:text-white/75"
                  : "hover:opacity-70"
              )}
            >
              {drawerOpen ? (
                <X className="h-5 w-5 stroke-[1.75]" />
              ) : (
                <Menu className="h-5 w-5 stroke-[1.75]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Architectural Mega-Dropdowns (CORE & PRIVÉ) */}
      <AnimatePresence>
        {openDropdown ? (
          <motion.div
            key={openDropdown}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => openMenu(openDropdown)}
            onMouseLeave={scheduleCloseMenu}
            style={{ top: showAnnouncement ? "92px" : "60px" }}
            className="fixed inset-x-0 z-40 hidden justify-center px-6 pt-2 md:flex"
          >
            {openDropdown === "core" ? (
              <div className="grid w-full max-w-4xl grid-cols-12 gap-6 rounded-2xl border border-black/12 bg-white/98 p-6 text-[#0A0A0A] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.28)] backdrop-blur-md">
                {/* Col 1: Shop by Category */}
                <div className="col-span-4 space-y-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#666666]">
                    Shop by Category
                  </p>
                  <ul className="space-y-1.5">
                    <li>
                      <Link
                        href="/core"
                        onClick={() => {
                          dispatchCoreFilter({ category: "ALL", season: "all" });
                          closeMenuImmediately();
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A0A0A] transition-opacity hover:opacity-65"
                      >
                        <span>All Core Silhouettes</span>
                      </Link>
                    </li>
                    {navCoreCategories.map((cat) => (
                      <li key={cat}>
                        <Link
                          href={`/core?category=${encodeURIComponent(cat)}`}
                          onClick={() => {
                            dispatchCoreFilter({ category: cat });
                            closeMenuImmediately();
                          }}
                          className="block text-xs font-medium text-[#52525B] transition-colors hover:text-[#0A0A0A]"
                        >
                          {cat}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-1">
                      <Link
                        href="/core#set-builder"
                        onClick={closeMenuImmediately}
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0A0A0A] underline underline-offset-4 hover:opacity-70"
                      >
                        <span>Monochrome Set Builder</span>
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Col 2: By Season */}
                <div className="col-span-4 space-y-2.5 border-l border-black/8 pl-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#666666]">
                    By Season
                  </p>
                  <ul className="space-y-2.5">
                    {[
                      {
                        season: "summer" as const,
                        title: "Summer Collection",
                        meta: "Breathable tees, caps & light essentials",
                      },
                      {
                        season: "winter" as const,
                        title: "Winter Heavyweight",
                        meta: "Structured hoodies, sweatshirts & joggers",
                      },
                      {
                        season: "forever" as const,
                        title: "Forever Essentials",
                        meta: "Year-round staples & everyday socks",
                      },
                    ].map((entry) => (
                      <li key={entry.season}>
                        <Link
                          href={`/core?season=${entry.season}`}
                          onClick={() => {
                            dispatchCoreFilter({
                              season: entry.season,
                              category: "ALL",
                            });
                            closeMenuImmediately();
                          }}
                          className="group block"
                        >
                          <span className="text-xs font-semibold text-[#0A0A0A] group-hover:underline">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[#666666]">
                            {entry.meta}
                          </span>
                        </Link>
                      </li>
                    ))}
                    <li className="pt-1">
                      <Link
                        href="/atelier"
                        onClick={closeMenuImmediately}
                        className="text-xs font-medium text-[#52525B] transition-colors hover:text-[#0A0A0A]"
                      >
                        Atelier &amp; Fabrics →
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Col 3: Editorial Feature Card */}
                <Link
                  href="/core"
                  onClick={closeMenuImmediately}
                  className="group relative col-span-4 overflow-hidden rounded-xl bg-[#0A0A0B]"
                >
                  <img
                    src="/images/v13-core-hoodie-obsidian.jpg"
                    alt="KNITX Core"
                    className="h-full min-h-[210px] w-full object-cover object-center opacity-85 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4 text-white">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/80">
                      {navGsmRange} · PERMANENT
                    </span>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-syne text-sm font-extrabold uppercase">
                        Explore KNITX Core
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </div>
            ) : (
              <div className="grid w-full max-w-4xl grid-cols-12 gap-6 rounded-2xl border border-[#C9A96E]/35 bg-[#0A0A0D]/98 p-6 text-[#F5F0E8] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md">
                {/* Col 1: Privé Salon */}
                <div className="col-span-4 space-y-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A96E]">
                    Privé Salon
                  </p>
                  <ul className="space-y-3">
                    {[
                      {
                        href: "/prive",
                        title: "Privé Salon",
                        meta: "Exclusive handmade releases & previews",
                      },
                      {
                        href: "/drops",
                        title: "Active Drops",
                        meta: "Limited-batch & 1-of-1 editions",
                      },
                      {
                        href: "/archive",
                        title: "Archive Ledger",
                        meta: "Retired patterns · Zero restocks",
                      },
                    ].map((entry) => (
                      <li key={entry.href}>
                        <Link
                          href={entry.href}
                          onClick={closeMenuImmediately}
                          className="group block"
                        >
                          <span className="text-xs font-semibold text-[#F5F0E8] group-hover:text-[#C9A96E]">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[#9D9589]">
                            {entry.meta}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 2: Community & Craft */}
                <div className="col-span-4 space-y-2.5 border-l border-white/10 pl-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A96E]">
                    Community &amp; Craft
                  </p>
                  <ul className="space-y-3">
                    {[
                      {
                        href: "/vote",
                        title: "Community Ballot",
                        meta: "Vote on the next Privé drop",
                      },
                      {
                        href: "/submit",
                        title: "Submit Concept",
                        meta: "Creator residency submissions",
                      },
                      {
                        href: "/atelier",
                        title: "Atelier & Craft",
                        meta: "Sample-first cut & sew process",
                      },
                    ].map((entry) => (
                      <li key={entry.href}>
                        <Link
                          href={entry.href}
                          onClick={closeMenuImmediately}
                          className="group block"
                        >
                          <span className="text-xs font-semibold text-[#F5F0E8] group-hover:text-[#C9A96E]">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[#9D9589]">
                            {entry.meta}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 3: Privé Feature Card */}
                <Link
                  href="/prive"
                  onClick={closeMenuImmediately}
                  className="group relative col-span-4 overflow-hidden rounded-xl border border-[#C9A96E]/25 bg-[#111114]"
                >
                  <img
                    src="/images/v13-drops-shadow-runway.jpg"
                    alt="KNITX Privé"
                    className="h-full min-h-[210px] w-full object-cover object-center opacity-75 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-[#070709]/35 to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4 text-[#F5F0E8]">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#C9A96E]">
                      BY INVITATION · ZERO RESTOCKS
                    </span>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-editorial text-lg italic">
                        Enter KNITX Privé
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C9A96E] transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Full-Height Mobile Drawer (Theme & Sub-Brand Aware) */}
      <AnimatePresence>
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            />

            <motion.aside
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              style={{
                backgroundColor: shellPalette.bg,
                color: shellPalette.ink,
                borderColor: shellPalette.border,
              }}
              className="relative ml-auto flex h-full w-full max-w-sm flex-col justify-between gap-8 overflow-y-auto border-l px-5 py-5 sm:px-6"
            >
              <div>
                <div
                  style={{ borderColor: shellPalette.border }}
                  className="flex min-h-[44px] shrink-0 items-center justify-between border-b pb-3"
                >
                  <Link
                    href={isPriveChrome ? "/prive" : "/"}
                    onClick={() => setDrawerOpen(false)}
                    style={{ color: shellPalette.ink }}
                    className="inline-flex min-h-[40px] items-center gap-2.5"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: accentColor }}
                      className="h-1.5 w-1.5"
                    />
                    <span
                      className={
                        isPriveChrome
                          ? "font-editorial text-[20px] italic font-normal tracking-[0.06em]"
                          : "font-syne text-[15px] font-extrabold uppercase tracking-[0.26em]"
                      }
                    >
                      {brandName}
                    </span>
                  </Link>
                  <button
                    suppressHydrationWarning
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    style={{ color: shellPalette.ink }}
                    className="-mr-2 inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center transition-opacity hover:opacity-70"
                  >
                    <X className="h-5 w-5 stroke-[1.75]" />
                  </button>
                </div>

                <nav
                  style={{ borderColor: shellPalette.border }}
                  className="mt-5 border-y"
                >
                  {navItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    const subLinks: Array<{
                      label: string;
                      href: string;
                      detail?: {
                        category?: string;
                        season?: "all" | "summer" | "winter" | "forever";
                      };
                    }> =
                      item.key === "core"
                        ? [
                            {
                              label: "All",
                              href: "/core",
                              detail: { category: "ALL", season: "all" },
                            },
                            {
                              label: "Summer",
                              href: "/core?season=summer",
                              detail: { category: "ALL", season: "summer" },
                            },
                            {
                              label: "Winter",
                              href: "/core?season=winter",
                              detail: { category: "ALL", season: "winter" },
                            },
                            ...navCoreCategories.slice(0, 3).map((cat) => ({
                              label: cat,
                              href: `/core?category=${encodeURIComponent(cat)}`,
                              detail: { category: cat },
                            })),
                          ]
                        : item.key === "prive"
                          ? [
                              { label: "Drops", href: "/drops" },
                              { label: "Archive", href: "/archive" },
                              { label: "Vote", href: "/vote" },
                              { label: "Submit", href: "/submit" },
                              { label: "Atelier", href: "/atelier" },
                            ]
                          : [];

                    return (
                      <div
                        key={item.key}
                        style={{ borderColor: shellPalette.border }}
                        className="border-b last:border-b-0"
                      >
                        <Link
                          href={item.href}
                          data-page-key={item.key}
                          onClick={() => setDrawerOpen(false)}
                          className="flex min-h-[52px] items-center justify-between py-3.5 transition-opacity hover:opacity-75 sm:py-4"
                        >
                          <div className="flex items-baseline gap-4">
                            <span
                              style={{ color: shellPalette.muted }}
                              className="font-mono text-[10px] tracking-[0.18em]"
                            >
                              {item.num}
                            </span>
                            <span
                              style={{
                                color: isActive ? accentColor : shellPalette.ink,
                              }}
                              className="font-syne text-xl font-extrabold uppercase tracking-[0.04em]"
                            >
                              {item.label}
                            </span>
                            {item.badge ? (
                              <span
                                style={{
                                  borderColor: shellPalette.border,
                                  backgroundColor: shellPalette.surface,
                                  color: shellPalette.ink,
                                }}
                                className="border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em]"
                              >
                                {item.badge}
                              </span>
                            ) : null}
                          </div>
                          <span
                            style={{ color: shellPalette.muted }}
                            className="font-mono text-[10px] uppercase tracking-[0.18em]"
                          >
                            {isActive ? "ACTIVE" : "→"}
                          </span>
                        </Link>
                        {subLinks.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pb-3.5 pl-8">
                            {subLinks.map((sub) => (
                              <Link
                                key={sub.label}
                                href={sub.href}
                                onClick={() => {
                                  if (sub.detail) {
                                    dispatchCoreFilter(sub.detail);
                                  }
                                  setDrawerOpen(false);
                                }}
                                style={{
                                  borderColor: shellPalette.border,
                                  color: shellPalette.muted,
                                }}
                                className="rounded-full border px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-current hover:text-current"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </nav>

                {/* Mobile House <-> Privé Sub-Brand Switcher */}
                {isPriveChrome ? (
                  <Link
                    href={coreSubBrandEnabled ? "/core" : "/"}
                    onClick={() => setDrawerOpen(false)}
                    style={{
                      borderColor: shellPalette.border,
                      backgroundColor: shellPalette.surface,
                      color: shellPalette.ink,
                    }}
                    className="mt-4 flex min-h-[44px] items-center justify-between border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  >
                    <span>
                      {coreSubBrandEnabled
                        ? "← SWITCH TO KNITX CORE"
                        : "← KNITX HOUSE"}
                    </span>
                    <span style={{ color: accentColor }}>HOUSE</span>
                  </Link>
                ) : priveSubBrandEnabled ? (
                  <Link
                    href="/prive"
                    onClick={() => setDrawerOpen(false)}
                    style={{
                      borderColor: shellPalette.border,
                      backgroundColor: shellPalette.surface,
                      color: shellPalette.ink,
                    }}
                    className="mt-4 flex min-h-[44px] items-center justify-between border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  >
                    <span>
                      ENTER {config.subBrands?.prive?.name || "KNITX PRIVÉ"} →
                    </span>
                    <span style={{ color: accentColor }}>PRIVÉ</span>
                  </Link>
                ) : null}
              </div>

              <div
                style={{ borderColor: shellPalette.border }}
                className="shrink-0 space-y-4 border-t pt-5 pb-2"
              >
                {showUser ? (
                  <div className="space-y-2.5">
                    <Link
                      href="/account"
                      onClick={() => setDrawerOpen(false)}
                      style={{
                        borderColor: shellPalette.border,
                        backgroundColor: shellPalette.surface,
                        color: shellPalette.ink,
                      }}
                      className="flex min-h-[52px] items-center justify-between gap-3 border px-3.5 py-2.5 transition-opacity hover:opacity-85"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A0A0A] font-mono text-[11px] font-bold text-white uppercase">
                          {showUser.photoURL ? (
                            <img
                              src={showUser.photoURL}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            memberInitials
                          )}
                          <span
                            aria-hidden="true"
                            className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-sans text-xs font-semibold uppercase tracking-[0.14em]">
                              {showUser.displayName}
                            </p>
                            <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-emerald-600">
                              SIGNED IN
                            </span>
                          </div>
                          <p
                            style={{ color: shellPalette.muted }}
                            className="font-mono text-[9px] uppercase tracking-[0.16em]"
                          >
                            OPEN ACCOUNT &amp; ORDERS
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em]">
                        →
                      </span>
                    </Link>
                    <button
                      suppressHydrationWarning
                      type="button"
                      onClick={() => {
                        logout();
                        setDrawerOpen(false);
                      }}
                      style={{ color: accentColor }}
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center font-sans text-[11px] font-semibold uppercase tracking-[0.16em] underline underline-offset-4"
                    >
                      SIGN OUT
                    </button>
                  </div>
                ) : (
                  <button
                    suppressHydrationWarning
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setAuthModalOpen(true);
                    }}
                    style={{
                      backgroundColor: shellPalette.ink,
                      color: shellPalette.bg,
                    }}
                    className="min-h-[46px] w-full cursor-pointer py-3.5 text-center font-sans text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85"
                  >
                    SIGN IN / ACCOUNT
                  </button>
                )}

                <p
                  style={{ color: shellPalette.muted }}
                  className="font-mono text-[10px] leading-relaxed uppercase tracking-[0.18em]"
                >
                  {config.footerTagline}
                </p>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Top Offset Spacer for Non-Home Routes (Prevents React 19 Stale pt-[60px] Hydration Bug) */}
      {!isHome ? (
        <div
          aria-hidden="true"
          className={showAnnouncement ? "h-[92px]" : "h-[60px]"}
        />
      ) : null}

      {/* Main Content Canvas */}
      <main className="overflow-x-clip pt-0" style={{ paddingTop: 0 }}>
        {children}
      </main>

      {/* Minimalist Gallery Flagship Footer */}
      <footer
        style={{
          backgroundColor: shellPalette.bg,
          color: shellPalette.ink,
          borderColor: shellPalette.border,
        }}
        className="overflow-x-clip border-t"
      >
        <div className="mx-auto max-w-[1600px] px-4 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20">
          {/* Clean 4-Column Two-House Footer Grid */}
          <div
            style={{ borderColor: shellPalette.border }}
            className="grid grid-cols-2 gap-x-6 gap-y-9 border-b pb-12 sm:gap-10 sm:pb-14 lg:grid-cols-4"
          >
            <div className="col-span-2 lg:col-span-1">
              <div className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5"
                />
                <span
                  className={
                    isPriveChrome
                      ? "font-editorial text-sm italic tracking-[0.08em]"
                      : "font-syne text-xs font-extrabold uppercase tracking-[0.24em]"
                  }
                >
                  {brandName}
                </span>
              </div>
              <p
                style={{ color: shellPalette.muted }}
                className="mt-4 max-w-xs text-[13px] leading-relaxed"
              >
                {isPriveChrome
                  ? "KNITX Privé — exclusive numbered drops, one-of-one collector works, community ballots, and creator residencies."
                  : `KNITX House — heavyweight ${config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM"} KNITX Core essentials alongside strictly limited KNITX Privé editions.`}
              </p>
            </div>

            <div>
              <h2
                style={{ color: shellPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                KNITX HOUSE &amp; CORE
              </h2>
              <ul className="mt-4 space-y-2.5 text-[13px] font-medium">
                <li>
                  <Link
                    href="/"
                    className="transition-opacity hover:opacity-60"
                  >
                    Flagship Home
                  </Link>
                </li>
                {coreSubBrandEnabled ? (
                  <li>
                    <Link
                      href="/core"
                      className="transition-opacity hover:opacity-60"
                    >
                      {config.subBrands?.core?.name || config.coreTitle}
                    </Link>
                  </li>
                ) : null}
                {config.showAtelierSection ? (
                  <li>
                    <Link
                      href="/atelier"
                      className="transition-opacity hover:opacity-60"
                    >
                      Inside The Atelier
                    </Link>
                  </li>
                ) : null}
                <li>
                  <Link
                    href="/trailer"
                    className="transition-opacity hover:opacity-60"
                  >
                    Campaign Film
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#waitlist"
                    className="transition-opacity hover:opacity-60"
                  >
                    Community Waitlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2
                style={{ color: shellPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                {priveSubBrandEnabled ? "KNITX PRIVÉ" : "MEMBER ACCESS"}
              </h2>
              <ul className="mt-4 space-y-2.5 text-[13px] font-medium">
                {priveSubBrandEnabled ? (
                  <>
                    <li>
                      <Link
                        href="/prive"
                        className="transition-opacity hover:opacity-60"
                      >
                        Privé Salon
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/drops"
                        className="transition-opacity hover:opacity-60"
                      >
                        Exclusive Drops
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/archive"
                        className="transition-opacity hover:opacity-60"
                      >
                        Editions Archive
                      </Link>
                    </li>
                    {config.showVoteSection ? (
                      <li>
                        <Link
                          href="/vote"
                          className="transition-opacity hover:opacity-60"
                        >
                          Vote Next Drop
                        </Link>
                      </li>
                    ) : null}
                    {config.showSubmitSection ? (
                      <li>
                        <Link
                          href="/submit"
                          className="transition-opacity hover:opacity-60"
                        >
                          Submit Your Design
                        </Link>
                      </li>
                    ) : null}
                  </>
                ) : (
                  <>
                    <li>
                      <Link
                        href="/account"
                        className="transition-opacity hover:opacity-60"
                      >
                        My Account
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/#waitlist"
                        className="transition-opacity hover:opacity-60"
                      >
                        Priority Waitlist
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <h2
                style={{ color: shellPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                CLIENT CARE
              </h2>
              <ul
                style={{ color: shellPalette.muted }}
                className="mt-4 space-y-2 text-[13px]"
              >
                <li>Cut-to-order atelier lead time: 5–14 business days</li>
                <li>Complimentary insured pan-India dispatch</li>
                <li>Zero deadstock · Strictly zero restocks</li>
                <li className="pt-1 font-medium" style={{ color: shellPalette.ink }}>
                  <Link
                    href="/account"
                    className="transition-opacity hover:opacity-60"
                  >
                    Account &amp; Orders
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Monumental V11-Style Solid Edge-to-Edge Wordmark */}
          <div className="pt-8 sm:pt-10">
            <Link
              href={isPriveChrome ? "/prive" : "/"}
              aria-label={`${brandName} Flagship Home`}
              className="block overflow-hidden"
            >
              <span
                style={{ color: shellPalette.ink }}
                className={
                  isPriveChrome
                    ? "block w-full select-none font-editorial italic text-[clamp(3.2rem,14vw,11rem)] font-normal leading-[0.88] tracking-[-0.02em]"
                    : "block w-full select-none font-syne text-[clamp(3.6rem,18vw,15rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.04em]"
                }
              >
                {brandName}
              </span>
            </Link>

            <div
              style={{
                borderColor: shellPalette.border,
                color: shellPalette.muted,
              }}
              className="mt-7 flex flex-col gap-3 border-t pt-6 font-mono text-[10px] leading-relaxed uppercase tracking-[0.18em] sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:tracking-[0.2em]"
            >
              <span>{config.footerTagline}</span>
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <span>© 2026 {brandName}</span>
                <span aria-hidden="true" className="opacity-30">
                  ·
                </span>
                <Link
                  href="/admin"
                  className="opacity-70 transition-opacity hover:opacity-100"
                >
                  ADMIN
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
      {previewAuthorized ? (
        <FounderPreviewBar onExitPreview={handleExitPreview} />
      ) : null}
      <KnitxConciergeChat
        isPriveChrome={isPriveChrome}
        palette={shellPalette}
        pathname={normalizedPath}
      />

      <StorefrontSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        isPriveChrome={isPriveChrome}
      />

      <AnimatePresence>
        {authNotice ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={clearAuthNotice}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[80] inline-flex -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-[#0A0A0A] px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-white shadow-2xl"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-emerald-400"
            />
            <span>{authNotice}</span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
        )
      ) : null}

      <KnitxOpeningCurtain loading={loading} brandName={brandName} />
    </>
  );
}
