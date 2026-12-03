"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Play } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import DropProductCard from "@/components/flagship/DropProductCard";
import FlagshipIntroCurtain from "@/components/flagship/FlagshipIntroCurtain";
import OfferGameWidget from "@/components/OfferGameWidget";
import {
  DEFAULT_HOME_SECTIONS,
  isFutureLaunchDate,
  type CoreColor,
  type HomeSectionItem,
} from "@/lib/core-catalog";
import {
  FLAGSHIP_MEDIA,
  cleanFlagshipText,
  formatDropEditionLabel,
} from "@/lib/flagship-media";
import type { DropCampaign, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

type LookbookFilter = "all" | "revealed" | "veiled" | "one-of-one";

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const HARDCODED_COUNT_PATTERN =
  /\b(10\s*pieces|10\s*silhouettes|1[–-]4\s*units|3[–-]4\s*units|five\s*revealed|five\s*sealed|5\s*revealed|5\s*veiled)\b/i;

function computeCountdown(targetIso: string): CountdownParts | null {
  if (!isFutureLaunchDate(targetIso)) return null;
  const parsed = Date.parse(targetIso);
  if (!Number.isFinite(parsed)) return null;
  const diffSec = Math.max(0, Math.floor((parsed - Date.now()) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days: pad(Math.floor(diffSec / 86400)),
    hours: pad(Math.floor((diffSec % 86400) / 3600)),
    minutes: pad(Math.floor((diffSec % 3600) / 60)),
    seconds: pad(diffSec % 60),
  };
}

export default function FlagshipHomeClient({
  drop,
  products,
  candidateCount,
}: {
  drop: DropCampaign;
  products: Product[];
  candidateCount: number;
}) {
  const { user, setAuthModalOpen } = useAuth();
  const { config, resolvedPalette } = useStorefrontConfig();
  const { waitlistPass, isVaultUnlocked, joinWaitlist } = useVault();

  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [activeFilter, setActiveFilter] = useState<LookbookFilter>("all");

  const activePalette = useMemo<CoreColor[]>(() => {
    const items = (config.coreStore?.palette || [])
      .filter((c) => c.active)
      .slice()
      .sort((a, b) => a.order - b.order);
    return items.length > 0 ? items : config.coreStore?.palette || [];
  }, [config.coreStore?.palette]);

  const [selectedToneId, setSelectedToneId] = useState<string>(
    activePalette[0]?.id || "washed-obsidian"
  );

  const activeCoreTone = useMemo(
    () =>
      activePalette.find((c) => c.id === selectedToneId) || activePalette[0],
    [activePalette, selectedToneId]
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const dropsGate = config.siteAccess?.pages?.drops;
  const effectiveLaunchDate = useMemo(() => {
    if (dropsGate?.status === "coming_soon_undated") {
      return "";
    }
    if (
      dropsGate?.status === "coming_soon_dated" &&
      dropsGate.launchDate?.trim()
    ) {
      return dropsGate.launchDate.trim();
    }
    return config.dropLaunchDate?.trim() || "";
  }, [dropsGate?.status, dropsGate?.launchDate, config.dropLaunchDate]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isFutureLaunchDate(effectiveLaunchDate)) {
      setCountdown(null);
      return;
    }
    const update = () => setCountdown(computeCountdown(effectiveLaunchDate));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [mounted, effectiveLaunchDate]);

  useEffect(() => {
    if (mounted && user) {
      setFullName((prev) => prev || user.displayName || "");
      setEmail((prev) => prev || user.email || "");
    }
  }, [mounted, user]);

  const showUnlocked = mounted && isVaultUnlocked;
  const isDropLive =
    (mounted && config.dropPhase === "live") || drop.phase === "live";
  const canOpenDropProducts = showUnlocked || isDropLive;
  const showUser = mounted ? user : null;
  const showPass = mounted ? waitlistPass : null;
  const accentColor =
    resolvedPalette.accent || config.accentColor || "#E11D2E";
  const gridColsClass =
    config.gridColumns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  const cardDesign =
    config.siteAccess?.productCardDesign || "gallery_frameless";

  const homeFocus = config.siteAccess?.homeFocus || "split";
  const homeDropsDisplay =
    config.siteAccess?.homeDropsDisplay || "teaser_strip";
  const dropsIsLive = dropsGate?.status === "live";

  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || drop.dropNumber
  );

  const heroTitle =
    config.heroTitleOverride?.trim() ||
    (homeFocus === "core_first"
      ? config.coreStore?.title || config.coreTitle || "KNITX CORE"
      : cleanFlagshipText(
          config.activeDropTitle || drop.title || "MONSOON CONCRETE"
        ));

  const heroEyebrow =
    config.heroEyebrow?.trim() &&
    !HARDCODED_COUNT_PATTERN.test(config.heroEyebrow)
      ? config.heroEyebrow.trim()
      : `${editionLabel} · LIMITED DROPS & HEAVYWEIGHT CORE`;

  const heroSubtitle =
    config.heroSubtitle?.trim() &&
    !HARDCODED_COUNT_PATTERN.test(config.heroSubtitle)
      ? config.heroSubtitle.trim()
      : "Heavyweight Indian hoodies, sweatshirts, and joggers alongside strictly limited editions.";

  const coreSubtitleText =
    config.coreStore?.subtitle?.trim() ||
    config.coreSubtitle?.trim() ||
    "400–460 GSM hoodies, sweatshirts, and joggers in 8 mineral tones.";

  const orderedHomeSections = useMemo<HomeSectionItem[]>(() => {
    const raw = Array.isArray(config.siteAccess?.homeSections)
      ? config.siteAccess.homeSections
      : DEFAULT_HOME_SECTIONS;
    return raw
      .filter((section) => section.enabled)
      .slice()
      .sort((a, b) => a.order - b.order);
  }, [config.siteAccess?.homeSections]);

  const firstVisibleIsHero = orderedHomeSections[0]?.type === "hero";

  const { revealedCount, veiledCount } = useMemo(() => {
    const revealed = products.filter((p) => !p.isMystery).length;
    return {
      revealedCount: revealed,
      veiledCount: Math.max(0, products.length - revealed),
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => {
        if (activeFilter === "revealed") return !product.isMystery;
        if (activeFilter === "veiled") return product.isMystery;
        if (activeFilter === "one-of-one") return product.tier === "one-of-one";
        return true;
      });
  }, [products, activeFilter]);

  const handleWaitlistSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setWaitlistError(null);

    if (!fullName.trim() || !email.trim()) {
      setWaitlistError("Enter both your name and email address.");
      return;
    }

    setWaitlistSubmitting(true);
    try {
      await joinWaitlist(fullName, email);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not register right now.";
      setWaitlistError(cleanFlagshipText(msg));
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleLockedProductClick = () => {
    const waitlistEl = document.getElementById("waitlist");
    if (waitlistEl) {
      waitlistEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setAuthModalOpen(true);
  };

  const renderHeroSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#0A0A0A] text-white"
    >
      <img
        src={FLAGSHIP_MEDIA.heroEditorialLight}
        alt={section.customTitle?.trim() || heroTitle}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/45"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pt-24 pb-10 sm:px-8 sm:pb-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/85">
              <span
                aria-hidden="true"
                style={{ backgroundColor: accentColor }}
                className="h-1.5 w-1.5 shrink-0"
              />
              <span>{heroEyebrow}</span>
            </div>

            <h1 className="mt-3 font-poster text-5xl leading-[0.88] tracking-[0.01em] text-white uppercase sm:text-7xl lg:text-8xl">
              {section.customTitle?.trim() || heroTitle}
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {section.customSubtitle?.trim() || heroSubtitle}
            </p>

            {/* Exact 3-CTA Row */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={section.customCtaHref?.trim() || "/drops"}
                className="inline-flex min-h-[46px] items-center gap-2 bg-[#FFFFFF] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-90"
              >
                <span>{section.customCtaLabel?.trim() || "ENTER DROP"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/core"
                className="inline-flex min-h-[46px] items-center border border-white/40 bg-black/35 px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-black/60"
              >
                EXPLORE CORE
              </Link>
              <Link
                href="/trailer"
                className="inline-flex min-h-[46px] items-center gap-2 border border-white/30 bg-black/25 px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-black/55"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>WATCH FILM</span>
              </Link>
            </div>
          </div>

          {/* Borderless Conditional NEXT DROP WINDOW (only when mounted + future date set) */}
          {mounted && countdown !== null ? (
            <div className="self-start text-left lg:self-end lg:text-right">
              <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-white/75 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                NEXT DROP WINDOW
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold tracking-[0.12em] tabular-nums text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-3xl">
                {`${countdown.days} : ${countdown.hours} : ${countdown.minutes} : ${countdown.seconds}`}
              </div>
              <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em] text-white/65 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                DD · HH · MM · SS
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );

  const renderDropsSection = (section: HomeSectionItem) => {
    if (homeDropsDisplay === "hidden") return null;

    if (homeDropsDisplay === "coming_soon_banner") {
      return (
        <section
          key={section.id}
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
            color: resolvedPalette.ink,
          }}
          className="overflow-x-clip border-t py-14 sm:py-16"
        >
          <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
            <div className="relative overflow-hidden border border-[#1E1E22] bg-[#0A0A0A] text-[#FFFFFF]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="relative min-h-[280px] overflow-hidden lg:col-span-5">
                  <img
                    src={FLAGSHIP_MEDIA.dropsShadowRunway}
                    alt="Classified Drop runway silhouette"
                    className="h-full w-full object-cover object-center opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />
                  <div className="absolute bottom-4 left-4 border border-white/25 bg-black/80 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white">
                    CLASSIFIED RUNWAY ARCHIVE
                  </div>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: accentColor }}
                        className="h-1.5 w-1.5"
                      />
                      <span>
                        {editionLabel} ·{" "}
                        {dropsIsLive ? "LIVE RELEASE" : "COMING SOON"}
                      </span>
                    </span>
                    <h2 className="kx-display mt-3 text-3xl leading-[0.94] text-white sm:text-5xl">
                      {section.customTitle?.trim() ||
                        dropsGate?.headline ||
                        cleanFlagshipText(config.activeDropTitle || drop.title)}
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                      {section.customSubtitle?.trim() ||
                        dropsGate?.subline ||
                        "Small-batch and one-of-one experimental capsules remain sealed until opening."}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href={section.customCtaHref?.trim() || "/drops"}
                      className="inline-flex min-h-[44px] items-center gap-2 bg-white px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-85"
                    >
                      <span>
                        {section.customCtaLabel?.trim() ||
                          (dropsIsLive ? "ENTER DROPS" : "VIEW DROP STATUS")}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href="#waitlist"
                      className="inline-flex min-h-[44px] items-center border border-white/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-white"
                    >
                      JOIN WAITLIST
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div
            style={{ borderColor: resolvedPalette.border }}
            className="flex flex-col gap-5 border-b pb-6 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span style={{ color: resolvedPalette.muted }}>
                  {editionLabel} LOOKBOOK · {products.length} PIECES
                </span>
              </div>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
                {section.customTitle?.trim() ||
                  cleanFlagshipText(
                    config.activeDropTitle || drop.title || "MONSOON CONCRETE"
                  )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `ALL (${products.length})` },
                  { id: "revealed", label: `REVEALED (${revealedCount})` },
                  { id: "veiled", label: `VEILED (${veiledCount})` },
                  { id: "one-of-one", label: "1-OF-1" },
                ] as const
              ).map((tab) => {
                const isSelected = activeFilter === tab.id;
                return (
                  <button
                    suppressHydrationWarning
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: resolvedPalette.ink,
                            color: resolvedPalette.bg,
                            borderColor: resolvedPalette.ink,
                          }
                        : {
                            backgroundColor: resolvedPalette.bg,
                            color: resolvedPalette.muted,
                            borderColor: resolvedPalette.border,
                          }
                    }
                    className="min-h-[38px] cursor-pointer border px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                  >
                    {tab.label}
                  </button>
                );
              })}

              <Link
                href={section.customCtaHref?.trim() || "/drops"}
                style={{
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.ink,
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 border px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] hover:opacity-75"
              >
                <span>{section.customCtaLabel?.trim() || "ALL DROPS"}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div
            className={cn(
              "mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12",
              gridColsClass
            )}
          >
            {filteredProducts.map(({ product, index }) => (
              <DropProductCard
                key={product._id}
                product={product}
                index={index}
                design={cardDesign}
                showClear={!product.isMystery || canOpenDropProducts}
                onLockedClick={handleLockedProductClick}
                resolvedPalette={resolvedPalette}
                accentColor={accentColor}
                hoverBarLabel="VIEW PIECE · SELECT SIZE"
              />
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderCoreSection = (section: HomeSectionItem) => {
    if (!config.coreEnabled) return null;
    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-12 sm:py-16"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left (5 cols): Compact Core Spec, 8-Color Mineral Dot Strip & 1 Black CTA */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span style={{ color: resolvedPalette.muted }}>
                  KNITX CORE · 400–460 GSM
                </span>
              </div>

              <h2 className="mt-2.5 font-syne text-3xl leading-[0.94] font-extrabold uppercase tracking-[-0.03em] sm:text-5xl">
                {section.customTitle?.trim() ||
                  config.coreStore?.title ||
                  config.coreTitle ||
                  "KNITX CORE"}
              </h2>

              <p
                style={{ color: resolvedPalette.muted }}
                className="mt-3 max-w-md text-sm leading-relaxed"
              >
                {section.customSubtitle?.trim() || coreSubtitleText}
              </p>

              {/* Compact 8-Color Mineral Dot Strip */}
              {activePalette.length > 0 ? (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                    <span style={{ color: resolvedPalette.muted }}>
                      {activePalette.length} MINERAL TONES
                    </span>
                    <span className="font-semibold">
                      {activeCoreTone?.name.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activePalette.map((tone) => {
                      const isSelected = activeCoreTone?.id === tone.id;
                      return (
                        <button
                          suppressHydrationWarning
                          key={tone.id}
                          type="button"
                          onClick={() => setSelectedToneId(tone.id)}
                          aria-label={`Select ${tone.name}`}
                          title={tone.name}
                          className={cn(
                            "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-105",
                            isSelected
                              ? "scale-105 border-[#0A0A0A]"
                              : "border-transparent"
                          )}
                        >
                          <span
                            style={{
                              backgroundColor: tone.hex,
                              borderColor:
                                tone.borderHex || "rgba(0,0,0,0.16)",
                            }}
                            className="h-6 w-6 rounded-full border"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-6">
                <Link
                  href={
                    section.customCtaHref?.trim() ||
                    (activeCoreTone
                      ? `/core?color=${encodeURIComponent(activeCoreTone.id)}`
                      : "/core")
                  }
                  style={{
                    backgroundColor: resolvedPalette.ink,
                    color: resolvedPalette.bg,
                  }}
                  className="kx-btn-primary inline-flex min-h-[46px] items-center gap-2.5 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85"
                >
                  <span>
                    {section.customCtaLabel?.trim() || "EXPLORE KNITX CORE"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right (7 cols): Tight Asymmetric Up-Down 3-Photo Collage */}
            <div className="grid grid-cols-12 gap-3 lg:col-span-7">
              <Link
                href="/core?collection=monochrome-sets"
                style={{ borderColor: resolvedPalette.border }}
                className="kx-card group relative col-span-7 h-[340px] overflow-hidden border bg-[#0A0A0A] sm:h-[400px]"
              >
                <img
                  src={FLAGSHIP_MEDIA.coreJoggerSet}
                  alt="KNITX Core monochrome set"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/80">
                    CORE UNIFORM
                  </span>
                  <div className="mt-0.5 font-syne text-base font-extrabold uppercase">
                    MONOCHROME SETS
                  </div>
                </div>
              </Link>

              <div className="col-span-5 grid h-[340px] grid-rows-2 gap-3 sm:h-[400px]">
                <Link
                  href="/core?collection=heavyweight-hoodies"
                  style={{ borderColor: resolvedPalette.border }}
                  className="kx-card group relative overflow-hidden border bg-[#0A0A0A]"
                >
                  <img
                    src={FLAGSHIP_MEDIA.coreHoodieObsidian}
                    alt="460 GSM Heavyweight Hoodies"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em]">
                      460 GSM · HOODIES
                    </span>
                  </div>
                </Link>

                <Link
                  href="/core?collection=studio-sweatshirts"
                  style={{ borderColor: resolvedPalette.border }}
                  className="kx-card group relative overflow-hidden border bg-[#0A0A0A]"
                >
                  <img
                    src={FLAGSHIP_MEDIA.core8ColorMacro}
                    alt="8 Mineral Tones Sweatshirts"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em]">
                      8 MINERAL TONES
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderAtelierSection = (section: HomeSectionItem) => {
    if (!config.showAtelierSection) return null;
    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-3xl font-syne text-3xl leading-[0.95] font-extrabold uppercase tracking-[-0.03em] sm:text-5xl">
              {section.customTitle?.trim() ||
                "ONE SAMPLE SHOT. CUT ONLY WHEN CLAIMED."}
            </h2>
            <Link
              href={section.customCtaHref?.trim() || "/atelier"}
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start border px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-75 md:self-auto"
            >
              <span>
                {section.customCtaLabel?.trim() || "INSIDE THE ATELIER"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="mt-8 aspect-[21/9] w-full overflow-hidden border bg-black/5"
          >
            <img
              src={FLAGSHIP_MEDIA.atelierSunlit}
              alt="KNITX Indian Atelier cutting table"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="mt-8 grid grid-cols-1 gap-6 border-t pt-7 sm:grid-cols-3"
          >
            <div>
              <div className="font-poster text-4xl leading-none uppercase sm:text-5xl">
                0% DEADSTOCK
              </div>
              <div
                style={{ color: resolvedPalette.muted }}
                className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                CUT TO ORDER IN INDIA
              </div>
            </div>
            <div>
              <div className="font-poster text-4xl leading-none uppercase sm:text-5xl">
                LIMITED BATCHES
              </div>
              <div
                style={{ color: resolvedPalette.muted }}
                className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                NUMBERED EDITION RUNS
              </div>
            </div>
            <div>
              <div className="font-poster text-4xl leading-none uppercase sm:text-5xl">
                310–520 GSM
              </div>
              <div
                style={{ color: resolvedPalette.muted }}
                className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                CUSTOM MILLED TEXTILES
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderWaitlistSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      id="waitlist"
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-x-clip border-t py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div
              style={{ color: accentColor }}
              className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
            >
              {editionLabel} · COMMUNITY WAITLIST &amp; ACCOUNT ACCESS
            </div>
            <h2 className="mt-3 font-syne text-4xl leading-[0.94] font-extrabold uppercase tracking-[-0.03em] sm:text-6xl">
              {section.customTitle?.trim() || "JOIN THE WAITLIST."}
            </h2>
            <p
              style={{ color: resolvedPalette.muted }}
              className="mt-4 max-w-lg text-sm leading-relaxed sm:text-[15px]"
            >
              {section.customSubtitle?.trim() ||
                "Leave your name and email for priority access to limited-run editions and studio dye lots. Every pass binds directly to your member profile."}
            </p>
          </div>

          <div className="lg:col-span-6">
            {showPass ? (
              <div className="border border-black bg-[#0A0A0A] p-6 text-white sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/65">
                    #{String(showPass.position).padStart(4, "0")} VIP COLLECTOR
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A]">
                    <Check className="h-3 w-3" />
                    <span>ADMITTED</span>
                  </span>
                </div>
                <div className="mt-3 font-mono text-2xl font-bold tracking-[0.16em]">
                  {showPass.accessCode}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/drops"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-white px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-85"
                  >
                    <span>ENTER DROPS</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/core"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-white/35 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-white"
                  >
                    <span>ENTER CORE</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: resolvedPalette.bg,
                  borderColor: resolvedPalette.border,
                }}
                className="border p-6 sm:p-8"
              >
                <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      suppressHydrationWarning
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      aria-label="Full Name"
                      style={{
                        backgroundColor: resolvedPalette.surface,
                        borderColor: resolvedPalette.border,
                        color: resolvedPalette.ink,
                      }}
                      className="min-h-[46px] border px-3.5 text-sm focus:outline-none"
                    />
                    <input
                      suppressHydrationWarning
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      aria-label="Email Address"
                      style={{
                        backgroundColor: resolvedPalette.surface,
                        borderColor: resolvedPalette.border,
                        color: resolvedPalette.ink,
                      }}
                      className="min-h-[46px] border px-3.5 text-sm focus:outline-none"
                    />
                  </div>
                  <button
                    suppressHydrationWarning
                    type="submit"
                    disabled={waitlistSubmitting}
                    style={{
                      backgroundColor: resolvedPalette.ink,
                      color: resolvedPalette.bg,
                    }}
                    className="kx-btn-primary inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 disabled:opacity-55"
                  >
                    <span>
                      {waitlistSubmitting
                        ? "REGISTERING..."
                        : showUser
                          ? "ISSUE PRIORITY PASS"
                          : "REQUEST PRIORITY ACCESS"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {waitlistError ? (
                    <p
                      style={{ color: accentColor }}
                      className="font-mono text-[10px] uppercase tracking-[0.16em]"
                    >
                      {waitlistError}
                    </p>
                  ) : null}
                </form>

                <div
                  style={{ borderColor: resolvedPalette.border }}
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4 font-mono text-[10px] uppercase tracking-[0.14em]"
                >
                  <span style={{ color: resolvedPalette.muted }}>
                    Already granted access?
                  </span>
                  <button
                    suppressHydrationWarning
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="cursor-pointer font-bold underline underline-offset-4 hover:opacity-75"
                  >
                    SIGN IN TO YOUR ACCOUNT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  const renderCommunityDiptychSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      className="overflow-x-clip bg-[#0A0A0A] text-[#FFFFFF]"
    >
      {config.showVoteSection || config.showSubmitSection ? (
        <div className="grid grid-cols-1 md:grid-cols-2">
          {config.showVoteSection ? (
            <Link
              href="/vote"
              className={cn(
                "group relative min-h-[380px] overflow-hidden border-b border-white/15 md:min-h-[450px] md:border-b-0",
                config.showSubmitSection
                  ? "md:border-r md:border-white/15"
                  : "md:col-span-2"
              )}
            >
              <img
                src={FLAGSHIP_MEDIA.knit1of1}
                alt="Vote Next Drop community ballot"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/25" />
              <div className="relative z-10 flex h-full flex-col justify-end p-7 sm:p-12">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
                  COMMUNITY BALLOT · {candidateCount} CANDIDATES
                </span>
                <h3 className="mt-2 font-syne text-3xl font-extrabold uppercase text-white sm:text-5xl">
                  VOTE NEXT DROP
                </h3>
                <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                  <span>CAST YOUR VOTE</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ) : null}

          {config.showSubmitSection ? (
            <Link
              href="/submit"
              className={cn(
                "group relative min-h-[380px] overflow-hidden md:min-h-[450px]",
                config.showVoteSection ? "" : "md:col-span-2"
              )}
            >
              <img
                src={FLAGSHIP_MEDIA.dropsShadowRunway}
                alt="Submit Your Design creator brief"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/25" />
              <div className="relative z-10 flex h-full flex-col justify-end p-7 sm:p-12">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
                  OPEN CREATOR BRIEF · CREDITED BY NAME
                </span>
                <h3 className="mt-2 font-syne text-3xl font-extrabold uppercase text-white sm:text-5xl">
                  SUBMIT YOUR DESIGN
                </h3>
                <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                  <span>OPEN SUBMISSION</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      ) : null}

      {/* Attached Jet-Black Archive Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-[#0A0A0A] px-4 py-4 sm:px-8">
        <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
          <span
            aria-hidden="true"
            style={{ backgroundColor: accentColor }}
            className="h-2.5 w-2.5 shrink-0"
          />
          <span>{editionLabel} &amp; EDITIONS ARCHIVE</span>
        </div>
        <Link
          href="/archive"
          className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white underline underline-offset-4 transition-opacity hover:opacity-75"
        >
          VIEW ARCHIVE →
        </Link>
      </div>
    </section>
  );

  const renderOfferGameSection = (section: HomeSectionItem) => {
    if (!config.engagement?.gameEnabled) return null;
    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
        }}
        className="overflow-x-clip border-t py-12 sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-8">
          <OfferGameWidget pageKey="home" source="home_offer_widget" />
        </div>
      </section>
    );
  };

  const renderEditorialBannerSection = (section: HomeSectionItem) => {
    const bannerTitle =
      section.customTitle?.trim() || section.label || "KNITX EDITORIAL";
    const bannerSubtitle =
      section.customSubtitle?.trim() ||
      "Crafted in small runs with heavyweight custom-milled cotton in India.";
    const ctaLabel = section.customCtaLabel?.trim() || "EXPLORE CORE";
    const rawHref = section.customCtaHref?.trim() || "/core";
    const isInternal = rawHref.startsWith("/");

    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-12 sm:py-16"
      >
        <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
              <span
                aria-hidden="true"
                style={{ backgroundColor: accentColor }}
                className="h-1.5 w-1.5 shrink-0"
              />
              <span style={{ color: resolvedPalette.muted }}>
                FEATURED EDITORIAL
              </span>
            </div>
            <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase tracking-[-0.02em] sm:text-4xl">
              {bannerTitle}
            </h2>
            <p
              style={{ color: resolvedPalette.muted }}
              className="mt-2.5 text-sm leading-relaxed"
            >
              {bannerSubtitle}
            </p>
          </div>

          {ctaLabel ? (
            isInternal ? (
              <Link
                href={rawHref}
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="kx-btn-primary inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 md:self-auto"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <a
                href={rawHref}
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="kx-btn-primary inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 md:self-auto"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            )
          ) : null}
        </div>
      </section>
    );
  };

  const renderSection = (section: HomeSectionItem) => {
    switch (section.type) {
      case "hero":
        return renderHeroSection(section);
      case "drops":
        return renderDropsSection(section);
      case "core":
        return renderCoreSection(section);
      case "atelier":
        return renderAtelierSection(section);
      case "waitlist":
        return renderWaitlistSection(section);
      case "community_diptych":
        return renderCommunityDiptychSection(section);
      case "offer_game":
        return renderOfferGameSection(section);
      case "editorial_banner":
        return renderEditorialBannerSection(section);
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        backgroundColor: resolvedPalette.bg,
        color: resolvedPalette.ink,
      }}
      className={cn(
        "min-h-screen overflow-x-clip",
        orderedHomeSections.length > 0 && !firstVisibleIsHero ? "pt-[60px]" : ""
      )}
    >
      <FlagshipIntroCurtain editionLabel={editionLabel} />

      {orderedHomeSections.length === 0 ? (
        <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
          <span
            style={{ color: resolvedPalette.muted }}
            className="font-mono text-[10px] uppercase tracking-[0.2em]"
          >
            HOMEPAGE LAYOUT EMPTY
          </span>
          <h1 className="mt-3 font-syne text-3xl font-extrabold uppercase">
            NO HOMEPAGE SECTIONS ENABLED
          </h1>
          <p
            style={{ color: resolvedPalette.muted }}
            className="mt-3 text-sm leading-relaxed"
          >
            Enable or add sections in Admin under Pages &amp; Builder, or
            explore Drops and Core directly below.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/core"
              style={{
                backgroundColor: resolvedPalette.ink,
                color: resolvedPalette.bg,
              }}
              className="inline-flex min-h-[44px] items-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
            >
              <span>EXPLORE CORE</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/drops"
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
              }}
              className="inline-flex min-h-[44px] items-center gap-2 border px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
            >
              <span>ENTER DROPS</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      ) : (
        orderedHomeSections.map((section) => renderSection(section))
      )}
    </div>
  );
}
