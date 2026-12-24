"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, Check, Lock, Play, Sparkles, Unlock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { EmbeddedTrailerModal } from "@/components/ComingSoonGateView";
import {
  KineticMaskReveal,
  LivingFoundingPass3D,
  MagneticButton,
  ScrollParallaxPlate,
} from "@/components/flagship/KineticMotionPrimitives";
import { isFutureLaunchDate } from "@/lib/core-catalog";
import {
  FLAGSHIP_MEDIA,
  cleanFlagshipText,
  formatDropEditionLabel,
  getFlagshipProductImage,
} from "@/lib/flagship-media";
import type { DropCampaign, Product } from "@/lib/types";
import { cn, formatInr } from "@/lib/utils";

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdownParts(launchDateIso?: string): CountdownParts | null {
  if (!isFutureLaunchDate(launchDateIso)) return null;
  const parsed = Date.parse(launchDateIso as string);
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

function PriveMonolithHero({
  heroBg,
  priveName,
  priveEyebrow,
  priveTagline,
  palette,
  trailerEnabled,
  coreEnabled,
  mounted,
  countdown,
  onExploreDrops,
  onOpenFilm,
  onScrollApply,
}: {
  heroBg: string;
  priveName: string;
  priveEyebrow: string;
  priveTagline: string;
  palette: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentForeground: string;
    border: string;
  };
  trailerEnabled: boolean;
  coreEnabled: boolean;
  mounted: boolean;
  countdown: CountdownParts | null;
  onExploreDrops: () => void;
  onOpenFilm: () => void;
  onScrollApply: () => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  void useReducedMotion;
  void useScroll;
  void useTransform;

  return (
    <section
      id="kx-prive-hero"
      ref={heroRef}
      data-kx-chapter="01"
      data-kx-chapter-label="Privé Monolith"
      className="relative flex min-h-[82svh] w-full flex-col justify-end overflow-hidden bg-[#070709] sm:h-[90svh] sm:min-h-[640px]"
    >
      <div className="relative flex h-full min-h-[inherit] w-full flex-col justify-end overflow-hidden bg-[#070709]">
        {/* Crisp Obsidian Backdrop */}
        <div className="absolute inset-0">
          <img
            src={heroBg}
            alt={priveName}
            className="h-full w-full object-cover object-center opacity-58"
          />
        </div>

        {/* Subtle Directional Gradient Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.58) 0%, rgba(7,7,9,0.28) 42%, rgba(7,7,9,0.96) 100%)",
          }}
        />

        {/* Foreground Editorial Composition */}
        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pt-24 pb-12 sm:px-8 sm:pb-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <KineticMaskReveal immediate delay={0.04}>
                <div
                  style={{ color: palette.accent }}
                  className="inline-flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.28em]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: palette.accent }}
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span>{priveEyebrow}</span>
                </div>
              </KineticMaskReveal>

              <KineticMaskReveal immediate delay={0.1}>
                <h1 className="mt-4 font-editorial text-5xl leading-[0.9] font-normal italic tracking-[-0.02em] text-[#F5F0E8] sm:text-7xl lg:text-[98px]">
                  {priveName}
                </h1>
              </KineticMaskReveal>

              <KineticMaskReveal immediate delay={0.16}>
                <p
                  style={{ color: palette.muted }}
                  className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
                >
                  {priveTagline}
                </p>
              </KineticMaskReveal>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  type="button"
                  onClick={onExploreDrops}
                  variant="champagne"
                  cursorLabel="DROPS"
                >
                  <span>Explore Drops</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </MagneticButton>

                {trailerEnabled ? (
                  <MagneticButton
                    type="button"
                    onClick={onOpenFilm}
                    variant="outline-light"
                    cursorLabel="PLAY FILM"
                    className="border-[#C9A96E]/55"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Screen Privé Film</span>
                  </MagneticButton>
                ) : null}

                <MagneticButton
                  type="button"
                  onClick={onScrollApply}
                  variant="ghost"
                  cursorLabel="APPLY"
                  className="border border-white/15 bg-black/35 text-[#E7D6B6] hover:border-[#C9A96E]/60"
                >
                  <span>Apply for Membership</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </MagneticButton>

                {coreEnabled ? (
                  <Link
                    href="/core"
                    className="inline-flex h-12 items-center px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9D9589] transition-colors hover:text-[#F5F0E8]"
                  >
                    ← KNITX Core
                  </Link>
                ) : null}
              </div>
            </div>

            {mounted && countdown !== null ? (
              <div
                style={{ borderColor: palette.border }}
                className="self-start border-l pl-5 text-left lg:self-end lg:border-r lg:border-l-0 lg:pr-5 lg:pl-0 lg:text-right"
              >
                <div
                  style={{ color: palette.accent }}
                  className="font-mono text-[9px] font-bold uppercase tracking-[0.24em]"
                >
                  NEXT SALON RELEASE
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold tracking-[0.12em] tabular-nums sm:text-3xl">
                  {`${countdown.days} : ${countdown.hours} : ${countdown.minutes} : ${countdown.seconds}`}
                </div>
                <div
                  style={{ color: palette.muted }}
                  className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em]"
                >
                  DD · HH · MM · SS
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FlagshipPriveClient({
  drop,
  products,
}: {
  drop: DropCampaign;
  products: Product[];
}) {
  const { user, setAuthModalOpen } = useAuth();
  const { config } = useStorefrontConfig();
  const { isVaultUnlocked, unlockVaultDemo } = useVault();

  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [tierFilter, setTierFilter] = useState<"all" | "one-of-one" | "small-batch">("all");
  const [hoveredWorldIdx, setHoveredWorldIdx] = useState<number | null>(null);

  // Private Community Application / Glimpse Notice State
  const [registryName, setRegistryName] = useState("");
  const [registryEmail, setRegistryEmail] = useState("");
  const [registryHandle, setRegistryHandle] = useState("");
  const [registryBusy, setRegistryBusy] = useState(false);
  const [registrySuccess, setRegistrySuccess] = useState<string | null>(null);
  const [registryError, setRegistryError] = useState<string | null>(null);
  const [glimpseNotifiedIds, setGlimpseNotifiedIds] = useState<Record<string, boolean>>({});
  const [glimpseBusyId, setGlimpseBusyId] = useState<string | null>(null);
  const [spotlightByCard, setSpotlightByCard] = useState<
    Record<string, { x: number; y: number; active: boolean }>
  >({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const priveConfig = config.subBrands?.prive;
  const palette = {
    bg: priveConfig?.palette?.bg || "#070709",
    surface: priveConfig?.palette?.surface || "#111114",
    ink: priveConfig?.palette?.ink || "#F5F0E8",
    muted: priveConfig?.palette?.muted || "#9D9589",
    accent: priveConfig?.palette?.accent || "#C9A96E",
    accentForeground: priveConfig?.palette?.accentForeground || "#070709",
    border: priveConfig?.palette?.border || "#262320",
  };

  const coreEnabled =
    config.subBrands?.core?.enabled !== false && config.coreEnabled !== false;
  const showUnlocked = mounted && isVaultUnlocked;
  const isDropLive =
    (mounted && config.dropPhase === "live") ||
    drop.phase === "live" ||
    priveConfig?.status === "live";
  const isHandmadeGlimpses =
    priveConfig?.glimpseMode === "handmade_glimpses" && !isDropLive;
  const canOpenDropProducts = showUnlocked || isDropLive;

  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || drop.dropNumber
  );
  const heroBg =
    priveConfig?.backgroundImage?.trim() || "/images/v13-drops-shadow-runway.jpg";
  const effectiveLaunchDate =
    priveConfig?.launchDate?.trim() ||
    config.siteAccess?.pages?.prive?.launchDate?.trim() ||
    config.dropLaunchDate?.trim() ||
    "";

  useEffect(() => {
    if (!mounted || !isFutureLaunchDate(effectiveLaunchDate)) {
      setCountdown(null);
      return;
    }
    const tick = () => setCountdown(computeCountdownParts(effectiveLaunchDate));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [mounted, effectiveLaunchDate]);

  useEffect(() => {
    if (mounted && user?.email) {
      setRegistryEmail((prev) => prev || user.email || "");
    }
  }, [mounted, user]);

  const filteredPieces = useMemo(() => {
    return products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => {
        if (tierFilter === "one-of-one") return product.tier === "one-of-one";
        if (tierFilter === "small-batch") return product.tier === "small-batch";
        return true;
      });
  }, [products, tierFilter]);

  const handleRegistrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistryError(null);
    setRegistrySuccess(null);
    const trimmed = registryEmail.trim();
    if (!trimmed) {
      setRegistryError("Enter your email to apply for KNITX Privé Community.");
      return;
    }
    setRegistryBusy(true);
    try {
      const combinedName = [
        registryName.trim(),
        registryHandle.trim() ? `(${registryHandle.trim()})` : "",
      ]
        .filter(Boolean)
        .join(" ");
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          ...(combinedName ? { name: combinedName } : {}),
          source: "prive_application",
          pageKey: "prive",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        alreadyRegistered?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setRegistryError(data.error || "Unable to register right now.");
      } else {
        setRegistrySuccess(
          data.alreadyRegistered
            ? "Your KNITX Privé application is already on file."
            : "Added to the KNITX Privé community application ledger."
        );
        setRegistryEmail("");
        setRegistryName("");
        setRegistryHandle("");
      }
    } catch {
      setRegistryError("Network error while submitting application.");
    } finally {
      setRegistryBusy(false);
    }
  };

  const handleNotifyGlimpse = async (productId: string, productTitle: string) => {
    const emailCandidate = (registryEmail || user?.email || "").trim();
    if (!emailCandidate) {
      setRegistryError(
        `Enter your email below to get notified when ${productTitle} unveils.`
      );
      const inputEl = document.getElementById("kx-prive-community-email");
      if (inputEl) {
        inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
        (inputEl as HTMLInputElement).focus();
      }
      return;
    }

    setGlimpseBusyId(productId);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailCandidate,
          ...(registryName.trim() ? { name: registryName.trim() } : {}),
          source: "prive_glimpse",
          pageKey: "prive",
        }),
      });
      if (res.ok) {
        setGlimpseNotifiedIds((prev) => ({ ...prev, [productId]: true }));
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setGlimpseBusyId(null);
    }
  };

  const scrollToCollection = () => {
    const el = document.getElementById("prive-collection");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const standards = [
    {
      num: "01",
      title: "SERIALIZED SMALL BATCHES",
      body: "Strictly limited 1-of-1 collector outerwear and 3–4 piece runs — archived permanently once claimed.",
    },
    {
      num: "02",
      title: "HANDMADE ARCHIVAL CONSTRUCTION",
      body: "Custom-milled heavy shells, hand-finished linings, and reinforced architectural seam geometry.",
    },
    {
      num: "03",
      title: "INVITATION-FIRST ACCESS",
      body: "Admitted collectors receive priority routing, private film screenings, and serialized garment provenance.",
    },
  ];

  const scrollToApply = () => {
    const el = document.getElementById("prive-apply");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";

  const priveWorlds = [
    {
      num: "01",
      title: "Exclusive Drops",
      eyebrow: "NUMBERED RELEASES",
      desc: "1-of-1 outerwear & strictly numbered small-batch capsules cut only when claimed.",
      href: "/drops",
      image: FLAGSHIP_MEDIA.dropsShadowRunway,
      cursor: "DROPS",
    },
    {
      num: "02",
      title: "Editions Archive",
      eyebrow: "PERMANENT LEDGER",
      desc: "Sequential release history & retired pattern blocks documented across India.",
      href: "/archive",
      image: FLAGSHIP_MEDIA.knit1of1,
      cursor: "ARCHIVE",
    },
    {
      num: "03",
      title: "Community Ballot",
      eyebrow: "COLLECTOR CURATION",
      desc: "UID-verified member voting deciding which prototypes enter upcoming production.",
      href: "/vote",
      image: FLAGSHIP_MEDIA.chainStitchTee,
      cursor: "VOTE",
    },
    {
      num: "04",
      title: "Creator Residency",
      eyebrow: "OPEN SUBMISSIONS",
      desc: "Independent garment concept submissions reviewed directly by the studio.",
      href: "/submit",
      image: FLAGSHIP_MEDIA.atelierSunlit,
      cursor: "SUBMIT",
    },
  ];

  const priveLayout = config.siteAccess?.pageLayouts?.prive || "obsidian_salon";

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.ink }}
      className="min-h-screen overflow-x-clip"
    >
      {/* ACT 1 — LAYOUT-ADAPTIVE PRIVÉ HERO */}
      {priveLayout === "atelier_lookbook" ? (
        <section
          style={{ borderColor: palette.border, backgroundColor: palette.bg }}
          className="border-b pt-28 pb-16 sm:pt-32 sm:pb-20"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <div
                style={{ color: palette.accent }}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.26em]"
              >
                {priveConfig?.eyebrow || "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON"}
              </div>
              <h1 className="mt-4 font-editorial text-5xl leading-[0.94] italic sm:text-7xl">
                {priveConfig?.name || "KNITX Privé"}
              </h1>
              <p
                style={{ color: palette.muted }}
                className="mt-4 max-w-lg text-sm leading-relaxed sm:text-base"
              >
                {priveConfig?.tagline ||
                  "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={scrollToCollection}
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentForeground,
                  }}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                >
                  <span>Explore Drops</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={scrollToApply}
                  style={{ borderColor: palette.border, color: palette.ink }}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 border px-6 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                >
                  <span>Apply for Membership</span>
                </button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div
                style={{ borderColor: palette.border, backgroundColor: palette.surface }}
                className="relative aspect-[4/5] w-full overflow-hidden border"
              >
                <img
                  src={heroBg}
                  alt={priveConfig?.name || "KNITX Privé"}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>
      ) : priveLayout === "minimal_gallery" ? (
        <section
          style={{ borderColor: palette.border, backgroundColor: palette.bg }}
          className="border-b px-4 pt-32 pb-20 text-center sm:px-8 sm:pt-36 sm:pb-24"
        >
          <div className="mx-auto max-w-3xl">
            <span
              style={{ color: palette.accent }}
              className="font-mono text-[10px] font-bold uppercase tracking-[0.28em]"
            >
              {priveConfig?.eyebrow || "KNITX PRIVÉ · MONOGRAPH"}
            </span>
            <h1 className="mt-4 font-editorial text-5xl leading-[0.92] italic sm:text-7xl lg:text-8xl">
              {priveConfig?.name || "KNITX Privé"}
            </h1>
            <p
              style={{ color: palette.muted }}
              className="mx-auto mt-5 max-w-xl text-sm leading-relaxed sm:text-base"
            >
              {priveConfig?.tagline ||
                "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                suppressHydrationWarning
                onClick={scrollToCollection}
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentForeground,
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
              >
                <span>View Salon</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={scrollToApply}
                style={{ borderColor: palette.border, color: palette.ink }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 border px-6 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
              >
                <span>Apply</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <PriveMonolithHero
          heroBg={heroBg}
          priveName={priveConfig?.name || "KNITX Privé"}
          priveEyebrow={
            priveConfig?.eyebrow || "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON"
          }
          priveTagline={
            priveConfig?.tagline ||
            "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases."
          }
          palette={palette}
          trailerEnabled={priveConfig?.trailerEnabled !== false}
          coreEnabled={coreEnabled}
          mounted={mounted}
          countdown={countdown}
          onExploreDrops={scrollToCollection}
          onOpenFilm={() => setTrailerOpen(true)}
          onScrollApply={scrollToApply}
        />
      )}

      {/* ACT 2 — 4-COLUMN EXPANDING ARCHITECTURAL PRIVÉ WORLDS CURTAIN */}
      <section
        id="kx-prive-worlds"
        data-kx-chapter="02"
        data-kx-chapter-label="Privé Worlds"
        style={{ borderColor: palette.border }}
        className="overflow-x-clip border-t bg-[#070709]"
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-5 sm:px-8">
          <span
            style={{ color: palette.accent }}
            className="font-mono text-[10px] font-bold uppercase tracking-[0.26em]"
          >
            02 · PRIVÉ WORLDS · ARCHITECTURAL CURTAIN
          </span>
          <span
            style={{ color: palette.muted }}
            className="hidden font-mono text-[10px] uppercase tracking-[0.18em] sm:inline"
          >
            HOVER ANY CHAPTER TO EXPAND
          </span>
        </div>

        <div className="flex min-h-[72svh] flex-col border-t border-white/10 lg:flex-row">
          {priveWorlds.map((world, idx) => {
            const isDimmed = hoveredWorldIdx !== null && hoveredWorldIdx !== idx;
            return (
              <Link
                key={world.num}
                href={world.href}
                data-cursor={world.cursor}
                onMouseEnter={() => setHoveredWorldIdx(idx)}
                onMouseLeave={() => setHoveredWorldIdx(null)}
                onFocus={() => setHoveredWorldIdx(idx)}
                onBlur={() => setHoveredWorldIdx(null)}
                className={cn(
                  "group relative flex min-h-[340px] flex-1 flex-col justify-end overflow-hidden border-b border-white/10 bg-[#0B0B0E] transition-[flex,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[72svh] lg:flex-1 lg:border-r lg:border-b-0 lg:last:border-r-0 lg:hover:flex-[1.55]",
                  isDimmed ? "lg:opacity-65" : "opacity-100"
                )}
              >
                <ScrollParallaxPlate
                  className="absolute inset-0 h-full w-full"
                  offsetY={["-6%", "6%"]}
                  scaleRange={[1.14, 1.03]}
                >
                  <img
                    src={world.image}
                    alt={world.title}
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </ScrollParallaxPlate>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#070709]/45 to-[#070709]/25 transition-opacity duration-500 group-hover:opacity-85"
                />

                {/* Top Gold Index Badge */}
                <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: palette.accent }}
                      className="font-mono text-xs font-bold tracking-[0.24em]"
                    >
                      {world.num}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/55 transition-colors group-hover:text-[#C9A96E]">
                      {world.eyebrow}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-editorial text-3xl italic leading-tight text-[#F5F0E8] transition-colors group-hover:text-[#E7D6B6] sm:text-4xl">
                      {world.title}
                    </h2>
                    <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-[#B5AEA2]">
                      {world.desc}
                    </p>
                    <span
                      style={{ color: palette.accent }}
                      className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                    >
                      <span>ENTER CHAPTER</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ACT 2 — CURATED EXCLUSIVE DROPS SALON GRID */}
      <section
        id="prive-collection"
        style={{ borderColor: palette.border }}
        className="scroll-mt-20 border-t py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div
            style={{ borderColor: palette.border }}
            className="flex flex-col gap-5 border-b pb-6 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <div
                style={{ color: palette.accent }}
                className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
              >
                {canOpenDropProducts ? (
                  <Unlock className="h-3 w-3 shrink-0" />
                ) : (
                  <Lock className="h-3 w-3 shrink-0" />
                )}
                <span>
                  {editionLabel} ·{" "}
                  {cleanFlagshipText(config.activeDropTitle || drop.title)}
                </span>
              </div>
              <h2 className="mt-2 font-editorial text-3xl italic sm:text-5xl">
                Exclusive Archive &amp; Small-Batch Works
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-5 border-b border-white/10">
                {(
                  [
                    { id: "all", label: `ALL (${products.length})` },
                    { id: "one-of-one", label: "1-OF-1" },
                    { id: "small-batch", label: "SMALL-BATCH" },
                  ] as const
                ).map((tab) => {
                  const active = tierFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setTierFilter(tab.id)}
                      className={cn(
                        "relative h-10 cursor-pointer px-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-colors",
                        active
                          ? "text-[#C9A96E]"
                          : "text-[#9D9589] hover:text-[#F5F0E8]"
                      )}
                    >
                      <span>{tab.label}</span>
                      {active ? (
                        <motion.span
                          layoutId="kx-prive-tier-underline"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A96E]"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <Link
                href="/drops"
                style={{
                  borderColor: palette.border,
                  color: palette.ink,
                }}
                className="inline-flex h-9 items-center gap-1.5 border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors hover:border-[#C9A96E] hover:text-[#C9A96E]"
              >
                <span>FULL DROPS CATALOG</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {!canOpenDropProducts ? (
            <div
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
              className="mt-6 flex flex-col items-start justify-between gap-4 border p-5 sm:flex-row sm:items-center"
            >
              <div>
                <span
                  style={{ color: palette.accent }}
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                >
                  {isHandmadeGlimpses
                    ? "HANDMADE ATELIER GLIMPSES · SPOTLIGHT PREVIEW"
                    : "PRIVATE COLLECTOR ACCESS GATED"}
                </span>
                <p
                  style={{ color: palette.muted }}
                  className="mt-1 text-xs leading-relaxed sm:text-sm"
                >
                  {isHandmadeGlimpses
                    ? "Move your cursor over any garment plate to lift the veil and request priority unveil notice below."
                    : "Sign in with an admitted account or activate local preview to open individual piece specifications and sizing."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {!user ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setAuthModalOpen(true)}
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentForeground,
                    }}
                    className="h-10 cursor-pointer px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  >
                    SIGN IN
                  </button>
                ) : null}
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => unlockVaultDemo()}
                  style={{ borderColor: palette.border, color: palette.ink }}
                  className="h-10 cursor-pointer border px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] hover:opacity-80"
                >
                  PREVIEW SALON
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPieces.map(({ product, index }) => {
              const title = cleanFlagshipText(product.title);
              const imgSrc = getFlagshipProductImage(
                product,
                index,
                (canOpenDropProducts || isHandmadeGlimpses) && !product.isMystery
              );
              const spot = spotlightByCard[product._id];
              const isGlimpseNotified = Boolean(glimpseNotifiedIds[product._id]);
              const cardBody = (
                <article
                  onPointerMove={(e) => {
                    if (!isHandmadeGlimpses) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    if (rect.width > 0 && rect.height > 0) {
                      setSpotlightByCard((prev) => ({
                        ...prev,
                        [product._id]: {
                          x: ((e.clientX - rect.left) / rect.width) * 100,
                          y: ((e.clientY - rect.top) / rect.height) * 100,
                          active: true,
                        },
                      }));
                    }
                  }}
                  onPointerLeave={() => {
                    if (!isHandmadeGlimpses) return;
                    setSpotlightByCard((prev) => ({
                      ...prev,
                      [product._id]: {
                        x: prev[product._id]?.x ?? 50,
                        y: prev[product._id]?.y ?? 50,
                        active: false,
                      },
                    }));
                  }}
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                  className="group flex h-full flex-col justify-between border transition-colors hover:border-[#C9A96E]"
                >
                  <div>
                    <div className="relative aspect-[3/4] overflow-hidden bg-black">
                      <img
                        src={imgSrc}
                        alt={title}
                        className={cn(
                          "h-full w-full object-cover object-center transition-all duration-700 group-hover:scale-[1.03]",
                          isHandmadeGlimpses && !spot?.active
                            ? "scale-[1.02] opacity-70 blur-[2px]"
                            : ""
                        )}
                      />
                      {isHandmadeGlimpses ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            background: spot?.active
                              ? `radial-gradient(220px circle at ${spot.x}% ${spot.y}%, rgba(201,169,110,0.16), rgba(7,7,9,0.72) 70%)`
                              : "radial-gradient(220px circle at 50% 45%, rgba(201,169,110,0.08), rgba(7,7,9,0.78) 70%)",
                          }}
                        />
                      ) : null}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span
                          style={{
                            backgroundColor: palette.bg,
                            borderColor: palette.border,
                            color: palette.accent,
                          }}
                          className="border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em]"
                        >
                          {product.tier === "one-of-one"
                            ? "1-OF-1 EDITION"
                            : "SMALL BATCH"}
                        </span>
                      </div>
                      {!canOpenDropProducts || product.isMystery ? (
                        <span
                          style={{
                            backgroundColor: palette.bg,
                            borderColor: palette.border,
                            color: palette.ink,
                          }}
                          className="absolute top-3 right-3 inline-flex items-center gap-1 border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em]"
                        >
                          <Lock className="h-2.5 w-2.5" />
                          <span>
                            {isHandmadeGlimpses
                              ? "ATELIER GLIMPSE"
                              : product.isMystery
                                ? "VEILED"
                                : "PREVIEW"}
                          </span>
                        </span>
                      ) : null}
                    </div>

                    <div className="p-5">
                      <div
                        style={{ color: palette.muted }}
                        className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]"
                      >
                        <span>{product.serialCode}</span>
                        <span>{product.gsmWeight}</span>
                      </div>
                      <h3 className="mt-2 font-editorial text-2xl leading-tight italic">
                        {title}
                      </h3>
                      <p
                        style={{ color: palette.muted }}
                        className="mt-2 line-clamp-2 text-xs leading-relaxed"
                      >
                        {cleanFlagshipText(product.description)}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{ borderColor: palette.border }}
                    className="flex items-center justify-between gap-2 border-t px-5 py-3.5 font-mono text-xs"
                  >
                    <span
                      style={{ color: palette.accent }}
                      className="font-bold tabular-nums"
                    >
                      {formatInr(product.priceInr)}
                    </span>
                    {isHandmadeGlimpses ? (
                      <button
                        type="button"
                        suppressHydrationWarning
                        disabled={glimpseBusyId === product._id}
                        onClick={() => void handleNotifyGlimpse(product._id, title)}
                        style={{
                          borderColor: palette.accent,
                          color: isGlimpseNotified
                            ? palette.accentForeground
                            : palette.accent,
                          backgroundColor: isGlimpseNotified
                            ? palette.accent
                            : "transparent",
                        }}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 border px-3 font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors"
                      >
                        <span>
                          {isGlimpseNotified
                            ? "NOTIFIED"
                            : glimpseBusyId === product._id
                              ? "SAVING..."
                              : "NOTIFY WHEN UNVEILED"}
                        </span>
                      </button>
                    ) : (
                      <span
                        style={{ color: palette.muted }}
                        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em]"
                      >
                        <span>
                          {canOpenDropProducts ? "INSPECT PIECE" : "GATED ACCESS"}
                        </span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </article>
              );

              if (canOpenDropProducts) {
                return (
                  <Link
                    key={product._id}
                    href={`/product/${product.slug}`}
                    className="block h-full"
                  >
                    {cardBody}
                  </Link>
                );
              }

              return (
                <div key={product._id} className="h-full">
                  {cardBody}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACT 3 — PRIVATE ATELIER STANDARDS + PRIVATE REGISTRY */}
      <section
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
        }}
        className="border-t py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1600px] space-y-12 px-4 sm:px-8">
          <div>
            <div
              style={{ color: palette.accent }}
              className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
            >
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>PRIVATE ATELIER STANDARDS</span>
            </div>
            <h2 className="mt-2 font-editorial text-3xl italic sm:text-5xl">
              Crafted Outside Seasonal Restock Cycles
            </h2>
          </div>

          <div
            style={{ borderColor: palette.border }}
            className="grid grid-cols-1 divide-y border md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {standards.map((item) => (
              <div
                key={item.num}
                style={{ borderColor: palette.border }}
                className="p-6 sm:p-8"
              >
                <span
                  style={{ color: palette.accent }}
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                >
                  {item.num}
                </span>
                <h3 className="mt-2 font-syne text-base font-extrabold uppercase tracking-[0.04em]">
                  {item.title}
                </h3>
                <p
                  style={{ color: palette.muted }}
                  className="mt-2.5 text-sm leading-relaxed"
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {/* Act 5 — Privé Community Application + Interactive 3D Privé Black Key Card */}
          <div
            id="prive-apply"
            data-kx-chapter="05"
            data-kx-chapter-label="Privé Black Key"
            style={{ backgroundColor: palette.bg, borderColor: palette.border }}
            className="grid grid-cols-1 items-center gap-10 rounded-2xl border p-6 sm:p-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <span
                style={{ color: palette.accent }}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.24em]"
              >
                05 · INVITATION REGISTRY · PRIVÉ BLACK KEY
              </span>
              <KineticMaskReveal delay={0.05}>
                <h3 className="mt-2.5 font-editorial text-3xl italic sm:text-5xl">
                  Apply for KNITX Privé
                </h3>
              </KineticMaskReveal>
              <p
                style={{ color: palette.muted }}
                className="mt-3 max-w-lg text-sm leading-relaxed"
              >
                Submit your name, email, and optional Instagram handle to engrave your Privé Black Key application for upcoming handmade drops and private community ballots.
              </p>

              <form
                onSubmit={handleRegistrySubmit}
                className="mt-6 space-y-3"
                noValidate
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    id="kx-prive-apply-name"
                    type="text"
                    suppressHydrationWarning
                    value={registryName}
                    onChange={(e) => setRegistryName(e.target.value)}
                    placeholder="Full Name"
                    aria-label="Full Name for Privé community application"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                      color: palette.ink,
                    }}
                    className="min-h-[48px] rounded-lg border px-4 text-sm focus:border-[#C9A96E] focus:outline-none"
                  />
                  <input
                    id="kx-prive-community-email"
                    type="email"
                    suppressHydrationWarning
                    value={registryEmail}
                    onChange={(e) => setRegistryEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email for Privé community application"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                      color: palette.ink,
                    }}
                    className="min-h-[48px] rounded-lg border px-4 text-sm focus:border-[#C9A96E] focus:outline-none"
                  />
                </div>

                <input
                  id="kx-prive-apply-instagram"
                  type="text"
                  suppressHydrationWarning
                  value={registryHandle}
                  onChange={(e) => setRegistryHandle(e.target.value)}
                  placeholder="Instagram handle (optional, e.g. @handle)"
                  aria-label="Instagram handle for Privé community application"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.ink,
                  }}
                  className="min-h-[46px] w-full rounded-lg border px-4 text-sm focus:border-[#C9A96E] focus:outline-none"
                />

                <MagneticButton
                  type="submit"
                  disabled={registryBusy}
                  variant="champagne"
                  size="lg"
                  cursorLabel="APPLY"
                  className="w-full rounded-lg"
                >
                  <span>
                    {registryBusy ? "Engraving Application..." : "Apply for Privé Key"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </MagneticButton>

                {registrySuccess || registryError ? (
                  <p
                    aria-live="polite"
                    style={{ color: registryError ? "#F87171" : palette.accent }}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    {registrySuccess ? <Check className="h-3.5 w-3.5" /> : null}
                    <span>{registryError || registrySuccess}</span>
                  </p>
                ) : null}
              </form>
            </div>

            <div className="lg:col-span-6">
              <LivingFoundingPass3D
                holderName={
                  registryName ||
                  registryHandle.replace(/^@/, "") ||
                  user?.displayName ||
                  ""
                }
                serialCode={registrySuccess ? "PRV-KEY-01" : "PRV-0000"}
                gsmRangeLabel={gsmRangeLabel}
                brandName={priveConfig?.name || "KNITX PRIVÉ"}
                statusLabel={registrySuccess ? "APPLICATION FILED" : "PRIVÉ BLACK KEY"}
              />
              <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E776C]">
                TYPE YOUR NAME TO ENGRAVE YOUR PRIVÉ BLACK KEY LIVE
              </p>
            </div>
          </div>
        </div>
      </section>

      <EmbeddedTrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        defaultCutId="drops_glimpse"
        accentColor={palette.accent}
        brandTitle={priveConfig?.name || "KNITX PRIVÉ"}
      />
    </div>
  );
}
