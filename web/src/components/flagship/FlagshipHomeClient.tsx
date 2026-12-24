"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Play } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { EmbeddedTrailerModal } from "@/components/ComingSoonGateView";
import DropProductCard from "@/components/flagship/DropProductCard";
import {
  KineticMaskReveal,
  KineticTiltCard,
  LivingFoundingPass3D,
  MagneticButton,
  ScrollParallaxPlate,
} from "@/components/flagship/KineticMotionPrimitives";
import OfferGameWidget from "@/components/OfferGameWidget";
import DualKineticWallSection from "@/components/flagship/home-sections/DualKineticWallSection";
import KineticRunwayDeckSection from "@/components/flagship/home-sections/KineticRunwayDeckSection";
import AtelierDissectionSection from "@/components/flagship/home-sections/AtelierDissectionSection";
import CraftSplitComparatorSection from "@/components/flagship/home-sections/CraftSplitComparatorSection";
import CollectorPassStudioSection from "@/components/flagship/home-sections/CollectorPassStudioSection";
import HorizontalLookbookReelSection from "@/components/flagship/home-sections/HorizontalLookbookReelSection";
import InteractiveGsmLabSection from "@/components/flagship/home-sections/InteractiveGsmLabSection";
import PriveSpotlightCinemaSection from "@/components/flagship/home-sections/PriveSpotlightCinemaSection";
import {
  CORE_COLLECTION_GARMENTS,
  DEFAULT_HOME_SECTIONS,
  coreGarmentToProduct,
  isFutureLaunchDate,
  resolveEffectiveGate,
  type CoreColor,
  type CoreGarment,
  type HomeSectionItem,
} from "@/lib/core-catalog";
import {
  FLAGSHIP_MEDIA,
  buildFlagshipTimeline,
  cleanFlagshipText,
  formatDropEditionLabel,
} from "@/lib/flagship-media";
import type { DropCampaign, Product } from "@/lib/types";
import { cn, formatInr } from "@/lib/utils";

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

function PinnedMonumentalHero({
  section,
  brandName,
  heroEyebrow,
  heroTitle,
  heroSubtitle,
  accentColor,
  coreEnabled,
  priveEnabled,
  dropsIsLive,
  mounted,
  countdown,
  gsmRangeLabel,
  onOpenFilm,
}: {
  section: HomeSectionItem;
  brandName: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  accentColor: string;
  coreEnabled: boolean;
  priveEnabled: boolean;
  dropsIsLive: boolean;
  mounted: boolean;
  countdown: CountdownParts | null;
  gsmRangeLabel: string;
  onOpenFilm: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);

  const rawTitle = (section.customTitle?.trim() || heroTitle).trim();
  const titleWords = rawTitle.split(/\s+/);
  const splitIdx = titleWords.length > 2 ? Math.ceil(titleWords.length / 2) : 1;
  const leadPhrase = titleWords.slice(0, splitIdx).join(" ");
  const italicPhrase = titleWords.slice(splitIdx).join(" ");

  void brandName;

  return (
    <section
      id="kx-act-hero"
      data-kx-chapter="01"
      data-kx-chapter-label="Flagship Hero"
      ref={heroRef}
      className="relative flex min-h-[82svh] w-full flex-col justify-end overflow-hidden bg-[#0A0A0B] text-white sm:h-[90svh] sm:min-h-[640px]"
    >
      {/* Clean Full-Bleed Architectural Backdrop */}
      <div className="absolute inset-0">
        <img
          src={FLAGSHIP_MEDIA.heroCampaign}
          alt={rawTitle}
          className="h-full w-full object-cover object-[68%_20%] sm:object-center"
        />
      </div>

      {/* Balanced Editorial Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/85 via-[#0A0A0B]/28 to-[#0A0A0B]/35"
      />

      {/* Foreground Architectural Composition */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1600px] flex-col justify-end px-4 pt-28 pb-10 sm:px-8 sm:pb-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <KineticMaskReveal delay={0.04}>
              <div className="inline-flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/90">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                />
                <span>{heroEyebrow}</span>
                <span className="hidden text-white/40 sm:inline">·</span>
                <span className="hidden text-white/75 sm:inline">
                    {gsmRangeLabel}
                  </span>
                </div>
              </KineticMaskReveal>

              <KineticMaskReveal delay={0.14}>
                <h1 className="mt-3.5 text-4xl leading-[0.94] tracking-[-0.03em] text-white sm:text-6xl lg:text-[74px]">
                  <span className="font-syne font-extrabold uppercase">
                    {leadPhrase}
                  </span>
                  {italicPhrase ? (
                    <>
                      {" "}
                      <span className="font-editorial font-normal italic tracking-[-0.01em] text-[#F5EFE4]">
                        {italicPhrase}
                      </span>
                    </>
                  ) : null}
                </h1>
              </KineticMaskReveal>

              <KineticMaskReveal delay={0.22}>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-[15px]">
                  {section.customSubtitle?.trim() || heroSubtitle}
                </p>
              </KineticMaskReveal>

              {/* Magnetic 3-CTA Row (Core, Privé, Inline Watch Film Modal) */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {coreEnabled ? (
                  <MagneticButton
                    href="/core"
                    variant="light"
                    cursorLabel="CORE"
                  >
                    <span>Explore Core</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </MagneticButton>
                ) : null}
                {priveEnabled ? (
                  <MagneticButton
                    href={section.customCtaHref?.trim() || "/prive"}
                    variant="outline-light"
                    cursorLabel="PRIVÉ"
                  >
                    <span>
                      {section.customCtaLabel?.trim() ||
                        (dropsIsLive ? "Enter KNITX Privé" : "KNITX Privé")}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </MagneticButton>
                ) : null}
                <MagneticButton
                  id="kx-hero-watch-film-btn"
                  type="button"
                  onClick={onOpenFilm}
                  variant="ghost"
                  cursorLabel="PLAY FILM"
                  className="border border-white/25 bg-black/25 text-white backdrop-blur-md hover:border-white/70"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Watch Film</span>
                </MagneticButton>
              </div>

              {/* Animated Scroll Hairline Cue */}
              <div className="mt-8 hidden items-center gap-3 font-mono text-[9px] uppercase tracking-[0.24em] text-white/65 sm:inline-flex">
                <span className="relative block h-px w-10 overflow-hidden bg-white/25">
                  <motion.span
                    aria-hidden="true"
                    animate={
                      prefersReduced
                        ? undefined
                        : { x: ["-100%", "100%"] }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 bg-white"
                  />
                </span>
                <span>SCROLL TO EXPLORE</span>
              </div>
            </div>

            {/* Borderless Conditional NEXT DROP WINDOW */}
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
}

function VelocityDualTrackRibbon({
  gsmRangeLabel,
}: {
  gsmRangeLabel: string;
}) {
  const prefersReduced = useReducedMotion();
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ribbonRef,
    offset: ["start end", "end start"],
  });

  const topX = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const bottomX = useTransform(scrollYProgress, [0, 1], ["5%", "-5%"]);

  const itemsA = [
    "KNITX CORE",
    gsmRangeLabel.toUpperCase(),
    "ZERO DEADSTOCK",
    "KNITX PRIVÉ",
    "CRAFTED IN INDIA",
  ];
  const itemsB = [
    "CUT ONLY WHEN CLAIMED",
    "SMALL-BATCH ARCHIVE",
    gsmRangeLabel.toUpperCase(),
    "CURATED COLORWAYS",
    "NUMBERED EDITIONS",
  ];

  return (
    <div
      ref={ribbonRef}
      aria-label="House specifications ribbon"
      className="overflow-hidden border-y border-white/10 bg-[#0A0A0B] py-4 text-[#F5F0E8]"
    >
      <motion.div
        style={prefersReduced ? undefined : { x: topX }}
        className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {[...itemsA, ...itemsA, ...itemsA].map((item, idx) => (
          <span
            key={`top-${idx}`}
            className="inline-flex items-center gap-8 font-syne text-xs font-extrabold uppercase tracking-[0.22em] text-white/85 sm:text-sm"
          >
            <span>{item}</span>
            <span className="h-1 w-1 rounded-full bg-[#C9A96E]" />
          </span>
        ))}
      </motion.div>

      <motion.div
        style={prefersReduced ? undefined : { x: bottomX }}
        className="mt-2.5 flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {[...itemsB, ...itemsB, ...itemsB].map((item, idx) => (
          <span
            key={`bot-${idx}`}
            className="inline-flex items-center gap-8 font-editorial text-sm italic tracking-[0.06em] text-[#C9A96E]/85 sm:text-base"
          >
            <span>{item}</span>
            <span className="text-[10px] not-italic text-white/30">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function ExpandingTwoHousesCurtain({
  section,
  coreName,
  coreTagline,
  priveName,
  priveTagline,
  priveEnabled,
  priveOpen,
  gsmRangeLabel,
}: {
  section: HomeSectionItem;
  coreName: string;
  coreTagline: string;
  priveName: string;
  priveTagline: string;
  priveEnabled: boolean;
  priveOpen: boolean;
  gsmRangeLabel: string;
}) {
  const [hoveredHouse, setHoveredHouse] = useState<"core" | "prive" | null>(
    null
  );
  const [priveCursor, setPriveCursor] = useState({ x: 50, y: 50, active: false });

  return (
    <section
      id="kx-act-houses"
      data-kx-chapter="02"
      data-kx-chapter-label="Two Houses"
      className="overflow-x-clip border-t border-black/10 bg-[#0A0A0B]"
    >
      <div className="flex min-h-[84svh] flex-col lg:flex-row">
        {/* 01 · KNITX CORE (Sunlit Permanent Wardrobe) */}
        <div
          data-cursor="EXPLORE"
          onMouseEnter={() => setHoveredHouse("core")}
          onMouseLeave={() => setHoveredHouse(null)}
          className={cn(
            "group relative flex min-h-[540px] flex-1 flex-col justify-end overflow-hidden bg-[#F4F3F0] transition-[flex,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[84svh] lg:flex-1 lg:hover:flex-[1.3]",
            hoveredHouse === "prive" ? "lg:opacity-80" : "opacity-100"
          )}
        >
          <ScrollParallaxPlate
            className="absolute inset-0 h-full w-full"
            offsetY={["-6%", "6%"]}
            scaleRange={[1.12, 1.02]}
          >
            <img
              src={FLAGSHIP_MEDIA.coreCampaignDuo}
              alt="KNITX Core heavyweight studio silhouettes"
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </ScrollParallaxPlate>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/25 to-black/10"
          />

          {/* Subtle Drifting Watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-8 select-none font-syne text-6xl font-extrabold uppercase tracking-[-0.04em] text-white/12 transition-transform duration-700 group-hover:translate-x-2 sm:left-12 sm:top-12 sm:text-8xl"
          >
            CORE
          </span>

          <div className="relative z-10 flex flex-col items-start p-7 text-white sm:p-12 lg:p-14">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80">
              01 · PERMANENT ESSENTIALS · {gsmRangeLabel}
            </span>
            <KineticMaskReveal>
              <h2 className="mt-2.5 font-syne text-3xl leading-[0.94] font-extrabold uppercase tracking-[-0.02em] sm:text-5xl lg:text-6xl">
                {coreName}
              </h2>
            </KineticMaskReveal>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
              {coreTagline ||
                section.customSubtitle?.trim() ||
                `Milled in ${gsmRangeLabel} combed French terry, garment-dyed in curated tones for everyday rotation.`}
            </p>
            <div className="mt-7">
              <MagneticButton href="/core" variant="light" cursorLabel="CORE">
                <span>Explore Core</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* 02 · KNITX PRIVÉ (Obsidian & Champagne-Gold Drops & Community) */}
        {priveEnabled ? (
          <div
            data-cursor="PRIVÉ"
            onMouseEnter={() => setHoveredHouse("prive")}
            onMouseLeave={() => {
              setHoveredHouse(null);
              setPriveCursor((prev) => ({ ...prev, active: false }));
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setPriveCursor({ x, y, active: true });
            }}
            className={cn(
              "group relative flex min-h-[540px] flex-1 flex-col justify-end overflow-hidden border-t border-white/15 bg-[#070709] transition-[flex,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[84svh] lg:flex-1 lg:border-t-0 lg:border-l lg:hover:flex-[1.3]",
              hoveredHouse === "core" ? "lg:opacity-80" : "opacity-100"
            )}
          >
            <ScrollParallaxPlate
              className="absolute inset-0 h-full w-full"
              offsetY={["-6%", "6%"]}
              scaleRange={[1.12, 1.02]}
            >
              <img
                src={FLAGSHIP_MEDIA.dropsShadowRunway}
                alt="KNITX Privé numbered handmade releases"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </ScrollParallaxPlate>

            {/* Live Cursor-Tracking Champagne-Gold Aura */}
            <div
              aria-hidden="true"
              style={{
                opacity: priveCursor.active ? 1 : 0,
                background: `radial-gradient(460px circle at ${priveCursor.x}% ${priveCursor.y}%, rgba(201,169,110,0.28), transparent 68%)`,
              }}
              className="pointer-events-none absolute inset-0 z-[4] transition-opacity duration-300"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-[#070709]/35 to-[#070709]/25"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-8 select-none font-editorial text-6xl italic text-[#C9A96E]/20 transition-transform duration-700 group-hover:-translate-x-2 sm:right-12 sm:top-12 sm:text-8xl"
            >
              Privé
            </span>

            <div className="relative z-10 flex flex-col items-start p-7 text-[#F5F0E8] sm:p-12 lg:p-14">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
                02 · EXCLUSIVE DROPS &amp; SALON
              </span>
              <KineticMaskReveal>
                <h2 className="mt-2.5 font-editorial text-4xl leading-[0.94] font-normal italic tracking-[-0.01em] text-[#F5F0E8] sm:text-6xl lg:text-7xl">
                  {priveName}
                </h2>
              </KineticMaskReveal>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B5AEA2]">
                {priveTagline ||
                  "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases."}
              </p>
              <div className="mt-7">
                <MagneticButton
                  href="/prive"
                  variant="champagne"
                  cursorLabel="PRIVÉ"
                >
                  <span>{priveOpen ? "Enter Privé" : "Apply for Privé"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </MagneticButton>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ScrollExpandingAtelierSection({
  section,
  resolvedPalette,
  gsmRangeLabel,
}: {
  section: HomeSectionItem;
  resolvedPalette: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    border: string;
  };
  gsmRangeLabel: string;
}) {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });

  const frameScale = useTransform(scrollYProgress, [0, 1], [0.9, 1.0]);
  const frameRadius = useTransform(scrollYProgress, [0, 1], [20, 0]);

  return (
    <section
      id="kx-act-atelier"
      data-kx-chapter="05"
      data-kx-chapter-label="The Atelier"
      style={{
        backgroundColor: "#FAF9F7",
        borderColor: resolvedPalette.border,
        color: "#0A0A0B",
      }}
      className="overflow-x-clip border-t py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#666666]">
              05 · THE INDIAN ATELIER · SAMPLE-FIRST STANDARD
            </span>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-3 text-3xl leading-[0.95] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                <span className="font-syne font-extrabold uppercase">
                  {section.customTitle?.trim() || "ONE SAMPLE SHOT."}
                </span>{" "}
                <span className="font-editorial font-normal italic text-[#3F3D38]">
                  Cut only when claimed.
                </span>
              </h2>
            </KineticMaskReveal>
          </div>

          <MagneticButton
            href={section.customCtaHref?.trim() || "/atelier"}
            variant="outline-dark"
            cursorLabel="ATELIER"
          >
            <span>{section.customCtaLabel?.trim() || "Inside the Atelier"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        {/* Scroll-Expanding Sunlit Atelier Cinema Plate */}
        <div ref={stageRef} className="mt-10 sm:mt-12">
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { scale: frameScale, borderRadius: frameRadius }
            }
            data-cursor="ATELIER"
            className="aspect-[16/10] w-full overflow-hidden border border-black/10 bg-[#ECEAE4] shadow-[0_24px_70px_rgba(10,10,10,0.08)] will-change-transform sm:aspect-[21/9]"
          >
            <img
              src={FLAGSHIP_MEDIA.atelierSunlit}
              alt="KNITX Indian Atelier sunlit pattern cutting table"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </div>

        {/* Crisp 3-Pillar Craft Strip */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-black/10 pt-8 sm:grid-cols-3">
          <div>
            <div className="font-editorial text-4xl italic leading-none text-[#0A0A0B] sm:text-5xl">
              0% Deadstock
            </div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666666]">
              CUT TO ORDER IN INDIA
            </div>
          </div>
          <div>
            <div className="font-syne text-3xl font-extrabold leading-none uppercase tracking-[-0.02em] text-[#0A0A0B] sm:text-4xl">
              LIMITED BATCHES
            </div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666666]">
              NUMBERED EDITION RUNS
            </div>
          </div>
          <div>
            <div className="font-syne text-3xl font-extrabold leading-none uppercase tracking-[-0.02em] text-[#0A0A0B] sm:text-4xl">
              {gsmRangeLabel}
            </div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666666]">
              CUSTOM MILLED TEXTILES
            </div>
          </div>
        </div>
      </div>
    </section>
  );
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
  const { waitlistPass, isVaultUnlocked, joinWaitlist, addToCart } = useVault();

  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [activeFilter, setActiveFilter] = useState<LookbookFilter>("all");
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [quickAddedKey, setQuickAddedKey] = useState<string | null>(null);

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
  const [spotlightSwatches, setSpotlightSwatches] = useState<
    Record<string, string>
  >({});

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

  const coreEnabled =
    config.subBrands?.core?.enabled !== false && config.coreEnabled !== false;
  const priveEnabled = config.subBrands?.prive?.enabled !== false;

  const homeFocus = config.siteAccess?.homeFocus || "split";
  const homeDropsDisplay =
    config.siteAccess?.homeDropsDisplay || "teaser_strip";
  const effectiveDropsGate = resolveEffectiveGate(
    config.siteAccess,
    config.subBrands,
    coreEnabled,
    "drops"
  );
  const dropsIsLive = priveEnabled && effectiveDropsGate === null;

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

  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const coreSubtitleText =
    config.coreStore?.subtitle?.trim() ||
    config.coreSubtitle?.trim() ||
    `${gsmRangeLabel} hoodies, sweatshirts, and joggers in curated mineral tones.`;

  const spotlightGarments = useMemo<CoreGarment[]>(() => {
    const custom = config.coreStore?.garments;
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    return CORE_COLLECTION_GARMENTS;
  }, [config.coreStore?.garments]);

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
    <React.Fragment key={section.id}>
      <PinnedMonumentalHero
        section={section}
        brandName={config.brandName || "KNITX"}
        heroEyebrow={heroEyebrow}
        heroTitle={heroTitle}
        heroSubtitle={heroSubtitle}
        accentColor={accentColor}
        coreEnabled={coreEnabled}
        priveEnabled={priveEnabled}
        dropsIsLive={dropsIsLive}
        mounted={mounted}
        countdown={countdown}
        gsmRangeLabel={gsmRangeLabel}
        onOpenFilm={() => setTrailerOpen(true)}
      />
      <VelocityDualTrackRibbon gsmRangeLabel={gsmRangeLabel} />
    </React.Fragment>
  );

  const renderDropsSection = (section: HomeSectionItem) => {
    if (!priveEnabled || homeDropsDisplay === "hidden") return null;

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
                  {config.subBrands?.prive?.name || "KNITX PRIVÉ"} · {editionLabel} LOOKBOOK · {products.length} PIECES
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
    if (!coreEnabled) return null;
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
            {/* Left (5 cols): Compact Core Spec, Active Palette Dot Strip & 1 Black CTA */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span style={{ color: resolvedPalette.muted }}>
                  KNITX CORE · {gsmRangeLabel}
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

              {/* Compact Active Palette Dot Strip */}
              {activePalette.length > 0 ? (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                    <span style={{ color: resolvedPalette.muted }}>
                      CURATED COLORWAYS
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
                    alt="Garment-Dyed Sweatshirts"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em]">
                      440 GSM · SWEATSHIRTS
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
      <ScrollExpandingAtelierSection
        key={section.id}
        section={section}
        resolvedPalette={resolvedPalette}
        gsmRangeLabel={gsmRangeLabel}
      />
    );
  };

  const renderWaitlistSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      id="waitlist"
      data-kx-chapter="06"
      data-kx-chapter-label="Founding Pass"
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="relative overflow-x-clip border-t py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left: Registry Copy + Form */}
          <div className="lg:col-span-6">
            <span
              style={{ color: resolvedPalette.muted }}
              className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: accentColor }}
                className="h-1.5 w-1.5 shrink-0 rounded-full"
              />
              <span>{editionLabel} · FOUNDING REGISTRY</span>
            </span>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-3 text-4xl leading-[0.94] tracking-[-0.03em] sm:text-5xl">
                <span className="font-syne font-extrabold uppercase">
                  {section.customTitle?.trim() || "JOIN THE"}
                </span>{" "}
                <span
                  style={{ color: resolvedPalette.muted }}
                  className="font-editorial font-normal italic"
                >
                  Founding List.
                </span>
              </h2>
            </KineticMaskReveal>
            <p
              style={{ color: resolvedPalette.muted }}
              className="mt-4 max-w-lg text-sm leading-relaxed sm:text-[15px]"
            >
              {section.customSubtitle?.trim() ||
                "Leave your name and email to reserve priority access to new Core dye lots and limited KNITX Privé editions."}
            </p>

            <div className="mt-8">
              {showPass ? (
                <div
                  style={{
                    backgroundColor: resolvedPalette.bg,
                    borderColor: resolvedPalette.border,
                  }}
                  className="border p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="font-mono text-[10px] uppercase tracking-[0.22em]"
                    >
                      #{String(showPass.position).padStart(4, "0")} FOUNDING MEMBER
                    </span>
                    <span className="inline-flex items-center gap-1.5 border border-emerald-600/30 bg-emerald-50 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                      <Check className="h-3 w-3" />
                      <span>ADMITTED</span>
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-2xl font-bold tracking-[0.16em]">
                    {showPass.accessCode}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/core"
                      style={{
                        backgroundColor: resolvedPalette.ink,
                        color: resolvedPalette.bg,
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85"
                    >
                      <span>Explore Core</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/drops"
                      style={{
                        borderColor: resolvedPalette.border,
                        color: resolvedPalette.ink,
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 border px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-75"
                    >
                      <span>Enter Drops</span>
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
                  className="border p-6 sm:p-7"
                >
                  <form onSubmit={handleWaitlistSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        id="kx-waitlist-name-input"
                        suppressHydrationWarning
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your Full Name"
                        aria-label="Full Name"
                        style={{
                          backgroundColor: resolvedPalette.surface,
                          borderColor: resolvedPalette.border,
                          color: resolvedPalette.ink,
                        }}
                        className="min-h-[48px] border px-4 text-sm focus:border-current focus:outline-none"
                      />
                      <input
                        id="kx-waitlist-email-input"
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
                        className="min-h-[48px] border px-4 text-sm focus:border-current focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={waitlistSubmitting}
                      suppressHydrationWarning
                      style={{
                        backgroundColor: resolvedPalette.ink,
                        color: resolvedPalette.bg,
                      }}
                      className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      <span>
                        {waitlistSubmitting
                          ? "Reserving Pass..."
                          : showUser
                            ? "Issue Priority Pass"
                            : "Request Priority Access"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {waitlistError ? (
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-600">
                        {waitlistError}
                      </p>
                    ) : null}
                  </form>

                  <div
                    style={{ borderColor: resolvedPalette.border }}
                    className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4 font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    <span style={{ color: resolvedPalette.muted }}>
                      Already granted access?
                    </span>
                    <button
                      suppressHydrationWarning
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      style={{ color: resolvedPalette.ink }}
                      className="cursor-pointer font-bold underline underline-offset-4 hover:opacity-75"
                    >
                      SIGN IN TO YOUR ACCOUNT
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live-Engraved 3D Founding Member Pass */}
          <div className="lg:col-span-6">
            <LivingFoundingPass3D
              holderName={fullName || showPass?.name || showUser?.displayName || ""}
              serialCode={showPass?.accessCode || null}
              position={showPass?.position || null}
              gsmRangeLabel={gsmRangeLabel}
              brandName={config.brandName || "KNITX"}
            />
            <p
              style={{ color: resolvedPalette.muted }}
              className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em]"
            >
              Type your name to preview live engraving
            </p>
          </div>
        </div>
      </div>
    </section>
  );

  const renderCommunityDiptychSection = (section: HomeSectionItem) => {
    if (!priveEnabled) return null;
    return (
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
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E]">
                  {config.subBrands?.prive?.name || "KNITX PRIVÉ"} · COMMUNITY BALLOT · {candidateCount} CANDIDATES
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
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E]">
                  {config.subBrands?.prive?.name || "KNITX PRIVÉ"} · OPEN CREATOR BRIEF · CREDITED BY NAME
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
  };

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

  const renderFabricManifestoSection = (section: HomeSectionItem) => {
    const specs = [
      {
        metric: "460 GSM",
        title: "HOODIE ARCHITECTURE",
        desc: "Heavyweight loop-back combed cotton terry with structured double-layer hood.",
      },
      {
        metric: "440 GSM",
        title: "SWEATSHIRT WEIGHT",
        desc: "Boxy drop-shoulder crewneck silhouette engineered for crisp drape.",
      },
      {
        metric: "400 GSM",
        title: "JOGGER FLEECE",
        desc: "Relaxed straight-leg and cuffed terry tailored to pair cleanly.",
      },
      {
        metric: `${activePalette.length} LOTS`,
        title: "MINERAL DYE LOTS",
        desc: "Enzyme-washed pigment palette with zero loud external branding.",
      },
    ];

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
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span style={{ color: resolvedPalette.muted }}>
                  TEXTILE &amp; GSM ARCHITECTURE
                </span>
              </div>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
                {section.customTitle?.trim() || "HEAVYWEIGHT FABRIC SPEC"}
              </h2>
            </div>
            <Link
              href="/core"
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
              }}
              className="inline-flex min-h-[42px] items-center gap-2 self-start border px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] hover:opacity-75 md:self-auto"
            >
              <span>SHOP CORE FABRICS</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="mt-7 aspect-[21/7] w-full overflow-hidden border bg-black/5"
          >
            <img
              src={FLAGSHIP_MEDIA.core8ColorMacro}
              alt="KNITX mineral cotton dye lots macro"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {specs.map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: resolvedPalette.surface,
                  borderColor: resolvedPalette.border,
                }}
                className="kx-card border p-5"
              >
                <div className="font-poster text-3xl leading-none uppercase sm:text-4xl">
                  {item.metric}
                </div>
                <div className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                  {item.title}
                </div>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-2 text-xs leading-relaxed"
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderLookbookMarqueeSection = (section: HomeSectionItem) => {
    const plates = [
      {
        src: FLAGSHIP_MEDIA.coreHoodieObsidian,
        label: "01 · CORE HOODIE 460 GSM",
        href: "/core?collection=heavyweight-hoodies",
      },
      {
        src: FLAGSHIP_MEDIA.coreSweatshirtSand,
        label: "02 · WARM SAND CREWNECK",
        href: "/core?collection=studio-sweatshirts",
      },
      {
        src: FLAGSHIP_MEDIA.coreNavyRustDuo,
        label: "03 · MINERAL UNIFORM SETS",
        href: "/core?collection=monochrome-sets",
      },
      {
        src: FLAGSHIP_MEDIA.dropsShadowRunway,
        label: `04 · ${editionLabel} ARCHIVE`,
        href: "/drops",
      },
    ];

    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                SEASONAL CAMPAIGN PLATES
              </span>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-4xl">
                {section.customTitle?.trim() || "EDITORIAL LOOKBOOK STRIP"}
              </h2>
            </div>
            <Link
              href="/core"
              className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] underline underline-offset-4 hover:opacity-75"
            >
              EXPLORE ALL LOOKS →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {plates.map((plate) => (
              <Link
                key={plate.label}
                href={plate.href}
                style={{ borderColor: resolvedPalette.border }}
                className="group relative aspect-[3/4] overflow-hidden border bg-[#0A0A0A]"
              >
                <img
                  src={plate.src}
                  alt={plate.label}
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-white/90">
                    {plate.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderCampaignFilmSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      className="relative overflow-x-clip border-t border-white/15 bg-[#0A0A0A] py-16 text-white sm:py-24"
    >
      <img
        src={FLAGSHIP_MEDIA.dropsShadowRunway}
        alt="KNITX House Campaign Film still"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/75"
      />
      <div className="relative z-10 mx-auto flex max-w-[1600px] flex-col gap-6 px-4 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
            <span
              aria-hidden="true"
              style={{ backgroundColor: accentColor }}
              className="h-1.5 w-1.5 shrink-0"
            />
            <span>01 CORE · 02 DROPS · 03 ATELIER</span>
          </div>
          <h2 className="mt-3 font-poster text-4xl leading-[0.9] uppercase sm:text-6xl">
            {section.customTitle?.trim() || "KNITX // EVERYTHING"}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
            {section.customSubtitle?.trim() ||
              "Watch the 6-cut A24 editorial house film in 16:9, 9:16, or 1:1 with custom 35mm optical finishing."}
          </p>
        </div>

        <Link
          href={section.customCtaHref?.trim() || "/trailer"}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 self-start bg-white px-7 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-90 lg:self-end"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{section.customCtaLabel?.trim() || "WATCH THE HOUSE FILM →"}</span>
        </Link>
      </div>
    </section>
  );

  const renderManifestoTickerSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      style={{
        backgroundColor: resolvedPalette.ink,
        color: resolvedPalette.bg,
      }}
      className="overflow-x-clip border-y border-white/15 py-3.5"
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-center gap-3 px-4 text-center sm:px-8">
        <span
          aria-hidden="true"
          style={{ backgroundColor: accentColor }}
          className="h-1.5 w-1.5 shrink-0"
        />
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-[11px]">
          {section.customTitle?.trim() ||
            `CRAFTED IN INDIA · ${gsmRangeLabel} HEAVYWEIGHT · ZERO DEADSTOCK · CURATED COLORWAYS · NUMBERED EDITIONS`}
        </p>
      </div>
    </section>
  );

  const renderFounderQuoteSection = (section: HomeSectionItem) => (
    <section
      key={section.id}
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-x-clip border-t py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-8">
        <span
          style={{ color: resolvedPalette.muted }}
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
        >
          HOUSE MANIFESTO
        </span>
        <blockquote className="mt-4 font-syne text-2xl leading-[1.08] font-extrabold uppercase tracking-[-0.02em] sm:text-5xl">
          “
          {section.customTitle?.trim() ||
            "WEIGHT YOU FEEL BEFORE YOU READ THE LABEL."}
          ”
        </blockquote>
        <p
          style={{ color: resolvedPalette.muted }}
          className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed sm:text-base"
        >
          {section.customSubtitle?.trim() ||
            "Heavyweight combed Indian terry and strictly numbered editions — cut only when claimed."}
        </p>
        <div className="mt-7">
          <Link
            href="/atelier"
            className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] underline underline-offset-4 hover:opacity-75"
          >
            <span>INSIDE THE ATELIER</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );

  const renderMembershipPerksSection = (section: HomeSectionItem) => {
    const pillars = [
      {
        num: "01",
        title: "ACCOUNT-BASED DROPS",
        body: "Numbered limited capsules admit queued accounts automatically — zero resellers or restocks.",
        ctaLabel: "JOIN WAITLIST",
        href: "/#waitlist",
      },
      {
        num: "02",
        title: "MATCHED DYE-LOT CORE",
        body: `${gsmRangeLabel} hoodies, sweatshirts, and joggers enzyme-dyed across curated mineral tones.`,
        ctaLabel: "EXPLORE CORE",
        href: "/core",
      },
      {
        num: "03",
        title: "CUT-TO-ORDER ZERO DEADSTOCK",
        body: "Every silhouette is cut and hand-finished per order inside our Indian atelier.",
        ctaLabel: "ATELIER PROCESS",
        href: "/atelier",
      },
    ];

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
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                HOUSE PRINCIPLES
              </span>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-4xl">
                {section.customTitle?.trim() || "COLLECTOR & CORE STANDARDS"}
              </h2>
            </div>
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="grid grid-cols-1 divide-y border md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                style={{ borderColor: resolvedPalette.border }}
                className="flex flex-col justify-between p-6 sm:p-8"
              >
                <div>
                  <span
                    style={{ color: accentColor }}
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                  >
                    {pillar.num}
                  </span>
                  <h3 className="mt-2 font-syne text-lg font-extrabold uppercase">
                    {pillar.title}
                  </h3>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-2.5 text-sm leading-relaxed"
                  >
                    {pillar.body}
                  </p>
                </div>
                <Link
                  href={pillar.href}
                  className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] underline underline-offset-4 hover:opacity-75"
                >
                  <span>{pillar.ctaLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderDropsComingSoonSection = (section: HomeSectionItem) => {
    if (!priveEnabled) return null;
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
            <div className="relative min-h-[260px] overflow-hidden sm:min-h-[320px] lg:col-span-5">
              <img
                src={FLAGSHIP_MEDIA.dropsShadowRunway}
                alt="Classified Drop runway silhouette"
                className="h-full w-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />
              <div className="absolute bottom-4 left-4 border border-white/25 bg-black/80 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white">
                {editionLabel} ·{" "}
                {dropsIsLive ? "RELEASE OPEN" : "CLASSIFIED PREVIEW"}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-10 lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: accentColor }}
                    className="h-1.5 w-1.5"
                  />
                  <span>
                    {dropsIsLive ? "DROP LIVE NOW" : "NEXT CAPSULE SCHEDULED"}
                  </span>
                </span>
                <h2 className="kx-display mt-3 text-3xl leading-[0.94] text-white sm:text-5xl">
                  {section.customTitle?.trim() ||
                    dropsGate?.headline ||
                    cleanFlagshipText(config.activeDropTitle || drop.title)}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                  {section.customSubtitle?.trim() ||
                    dropsGate?.subline ||
                    "Limited small-batch and one-of-one experimental capsules remain sealed until the release window opens."}
                </p>

                {mounted && countdown !== null ? (
                  <div className="mt-5 inline-flex flex-wrap items-center gap-4 border border-white/20 bg-white/5 px-4 py-2.5 font-mono text-white">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">
                      WINDOW
                    </span>
                    <span className="text-sm font-bold tracking-[0.14em] tabular-nums sm:text-base">
                      {`${countdown.days}D : ${countdown.hours}H : ${countdown.minutes}M : ${countdown.seconds}S`}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href={section.customCtaHref?.trim() || "/prive"}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-white px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-85"
                >
                  <span>
                    {section.customCtaLabel?.trim() ||
                      (dropsIsLive ? "ENTER PRIVÉ" : "VIEW PRIVÉ STATUS")}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="#waitlist"
                  className="inline-flex min-h-[44px] items-center justify-center border border-white/30 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-white"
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
  };

  const renderCoreSpotlightGridSection = (section: HomeSectionItem) => {
    if (!coreEnabled) return null;
    const featured = spotlightGarments.slice(0, 4);
    if (featured.length === 0) return null;

    const handleQuickAdd = (
      garment: CoreGarment,
      swatch: CoreGarment["swatches"][number],
      size: string
    ) => {
      const payload = coreGarmentToProduct(garment, swatch);
      const res = addToCart(payload, size);
      if (res.ok) {
        const feedbackKey = `${garment._id}-${size}`;
        setQuickAddedKey(feedbackKey);
        window.setTimeout(() => {
          setQuickAddedKey((prev) => (prev === feedbackKey ? null : prev));
        }, 1400);
      }
    };

    return (
      <section
        key={section.id}
        id="kx-act-core-gallery"
        data-kx-chapter="03"
        data-kx-chapter-label="Core Lookbook"
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
              >
                CORE WARDROBE · {gsmRangeLabel}
              </span>
              <KineticMaskReveal delay={0.05}>
                <h2 className="mt-2.5 text-3xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
                  <span className="font-syne font-extrabold uppercase">
                    {section.customTitle?.trim() || "CORE WARDROBE"}
                  </span>{" "}
                  <span
                    style={{ color: resolvedPalette.muted }}
                    className="font-editorial font-normal italic"
                  >
                    Lookbook
                  </span>
                </h2>
              </KineticMaskReveal>
              {section.customSubtitle?.trim() ? (
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-2.5 max-w-xl text-sm leading-relaxed"
                >
                  {section.customSubtitle.trim()}
                </p>
              ) : null}
            </div>

            <MagneticButton
              href={section.customCtaHref?.trim() || "/core"}
              variant="outline-dark"
              cursorLabel="ALL CORE"
            >
              <span>{section.customCtaLabel?.trim() || "Shop All Core"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((garment, cardIdx) => {
              const selectedSwatchId =
                spotlightSwatches[garment._id] || garment.defaultSwatchId;
              const swatch =
                garment.swatches.find((s) => s.id === selectedSwatchId) ||
                garment.swatches[0];
              if (!swatch) return null;
              const href = `/core/${garment._id}?color=${swatch.id}`;
              const quickSizes = (
                garment.sizes?.length ? garment.sizes : ["S", "M", "L", "XL"]
              ).slice(0, 4);
              const isCardAdded = Boolean(
                quickAddedKey && quickAddedKey.startsWith(`${garment._id}-`)
              );

              return (
                <motion.article
                  key={garment._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.65,
                    delay: cardIdx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col"
                >
                  <KineticTiltCard
                    maxTilt={5}
                    sheenOpacity={0.14}
                    dataCursor="VIEW"
                  >
                    <div
                      style={{ backgroundColor: resolvedPalette.surface }}
                      className="relative aspect-[3/4] w-full overflow-hidden"
                    >
                      <Link href={href} className="block h-full w-full">
                        <AnimatePresence mode="wait">
                          <motion.img
                            key={`${garment._id}-${swatch.id}`}
                            src={swatch.imageUrl}
                            alt={`${garment.title} — ${swatch.name}`}
                            initial={{ opacity: 0.25, scale: 1.03 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0.2 }}
                            transition={{
                              duration: 0.34,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        </AnimatePresence>
                      </Link>

                      {/* Gliding Hover Quick-Add Size Bar */}
                      <div
                        data-cursor="ADD"
                        className="absolute inset-x-0 bottom-0 z-30 translate-y-2 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 pt-10 pb-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100"
                      >
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
                          <span>{isCardAdded ? "ADDED ✓" : "QUICK ADD"}</span>
                          <span>{swatch.name}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {quickSizes.map((sz) => {
                            const justAdded =
                              quickAddedKey === `${garment._id}-${sz}`;
                            return (
                              <button
                                key={sz}
                                type="button"
                                suppressHydrationWarning
                                aria-label={`Quick add ${garment.title} size ${sz}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleQuickAdd(garment, swatch, sz);
                                }}
                                style={
                                  justAdded
                                    ? {
                                        backgroundColor: resolvedPalette.accent,
                                        color: resolvedPalette.accentForeground,
                                      }
                                    : undefined
                                }
                                className={cn(
                                  "flex h-8 cursor-pointer items-center justify-center font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-colors",
                                  justAdded
                                    ? ""
                                    : "bg-white/95 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white"
                                )}
                              >
                                {justAdded ? "✓" : sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </KineticTiltCard>

                  <div className="mt-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {garment.swatches.slice(0, 6).map((sw) => {
                          const isSelected = sw.id === swatch.id;
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              suppressHydrationWarning
                              aria-label={`Preview ${sw.name} for ${garment.title}`}
                              aria-pressed={isSelected}
                              title={sw.name}
                              onClick={() =>
                                setSpotlightSwatches((prev) => ({
                                  ...prev,
                                  [garment._id]: sw.id,
                                }))
                              }
                              style={{
                                backgroundColor: sw.hex,
                                borderColor:
                                  sw.borderHex || "rgba(0,0,0,0.22)",
                              }}
                              className={cn(
                                "h-3.5 w-3.5 cursor-pointer rounded-full border transition-transform hover:scale-110",
                                isSelected
                                  ? "ring-1 ring-current ring-offset-2"
                                  : "opacity-80 hover:opacity-100"
                              )}
                            />
                          );
                        })}
                      </div>
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="font-mono text-[9px] uppercase tracking-[0.14em]"
                      >
                        {garment.gsmWeight}
                      </span>
                    </div>

                    <Link
                      href={href}
                      className="flex items-baseline justify-between gap-3 pt-0.5"
                    >
                      <h3 className="truncate font-sans text-[13px] font-semibold uppercase tracking-[0.01em] group-hover:underline group-hover:underline-offset-4">
                        {garment.title}
                      </h3>
                      <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums">
                        {formatInr(garment.priceInr)}
                      </span>
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  const renderArchivePreviewSection = (section: HomeSectionItem) => {
    if (!priveEnabled) return null;
    const timeline = buildFlagshipTimeline(
      config.activeDropNumber || drop.dropNumber,
      config.activeDropTitle || drop.title,
      candidateCount
    );

    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-t py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                SEASONAL LEDGER · HOUSE TIMELINE
              </span>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
                {section.customTitle?.trim() || "EDITIONS & ROADMAP"}
              </h2>
              {section.customSubtitle?.trim() ? (
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-2 max-w-xl text-sm leading-relaxed"
                >
                  {section.customSubtitle.trim()}
                </p>
              ) : null}
            </div>

            <Link
              href={section.customCtaHref?.trim() || "/archive"}
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
              }}
              className="inline-flex min-h-[42px] items-center gap-2 self-start border px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] hover:opacity-75 md:self-auto"
            >
              <span>{section.customCtaLabel?.trim() || "VIEW ARCHIVE"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                style={{
                  backgroundColor: resolvedPalette.bg,
                  borderColor: resolvedPalette.border,
                }}
                className="kx-card group flex flex-col justify-between border p-4 transition-opacity hover:opacity-95"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-black/5">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3.5 flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
                    <span>{item.editionLabel}</span>
                    <span style={{ color: resolvedPalette.muted }}>
                      {item.timingLabel}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-syne text-base font-extrabold uppercase">
                    {item.title}
                  </h3>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-1.5 text-xs leading-relaxed"
                  >
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] underline underline-offset-4">
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderSplitCampaignFeatureSection = (section: HomeSectionItem) => {
    const priveOpen =
      dropsIsLive || config.subBrands?.prive?.glimpseMode === "handmade_glimpses";
    return (
      <ExpandingTwoHousesCurtain
        key={section.id}
        section={section}
        coreName={config.subBrands?.core?.name || "KNITX CORE"}
        coreTagline={config.subBrands?.core?.tagline || ""}
        priveName={config.subBrands?.prive?.name || "KNITX Privé"}
        priveTagline={config.subBrands?.prive?.tagline || ""}
        priveEnabled={priveEnabled}
        priveOpen={priveOpen}
        gsmRangeLabel={gsmRangeLabel}
      />
    );
  };

  const renderSocialProofPressSection = (section: HomeSectionItem) => {
    const metrics = [
      {
        value: gsmRangeLabel,
        label: "COMBED FRENCH TERRY",
        detail: "Custom-milled diagonal loopback fleece",
      },
      {
        value: `${activePalette.length} TONES`,
        label: "GARMENT-DYED PALETTE",
        detail: "Enzyme-washed mineral finish across Core",
      },
      {
        value: "0 UNITS",
        label: "DEADSTOCK POLICY",
        detail: "Cut to order inside our Indian atelier",
      },
      {
        value: "5 DAYS",
        label: "STUDIO DISPATCH",
        detail: "Inspected, numbered, and shipped direct",
      },
    ];

    return (
      <section
        key={section.id}
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="overflow-x-clip border-y py-10 sm:py-14"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <span
              style={{ color: resolvedPalette.muted }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
            >
              {section.customTitle?.trim() || "KNITX HOUSE CRAFT METRICS"}
            </span>
            {section.customSubtitle?.trim() ? (
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                {section.customSubtitle.trim()}
              </span>
            ) : null}
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="grid grid-cols-1 divide-y border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
          >
            {metrics.map((metric) => (
              <div
                key={metric.label}
                style={{ borderColor: resolvedPalette.border }}
                className="p-5 sm:p-6"
              >
                <div className="font-poster text-3xl leading-none uppercase sm:text-4xl">
                  {metric.value}
                </div>
                <div className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                  {metric.label}
                </div>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-1.5 text-xs leading-relaxed"
                >
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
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
      case "fabric_manifesto":
        return renderFabricManifestoSection(section);
      case "lookbook_marquee":
        return renderLookbookMarqueeSection(section);
      case "campaign_film":
        return renderCampaignFilmSection(section);
      case "manifesto_ticker":
        return renderManifestoTickerSection(section);
      case "founder_quote":
        return renderFounderQuoteSection(section);
      case "membership_perks":
        return renderMembershipPerksSection(section);
      case "drops_coming_soon":
        return renderDropsComingSoonSection(section);
      case "core_spotlight_grid":
        return renderCoreSpotlightGridSection(section);
      case "archive_preview":
        return renderArchivePreviewSection(section);
      case "split_campaign_feature":
        return renderSplitCampaignFeatureSection(section);
      case "social_proof_press":
        return renderSocialProofPressSection(section);
      case "edition_vault_ticker":
        return (
          <DualKineticWallSection
            key={section.id}
            section={section}
            resolvedPalette={resolvedPalette}
            accentColor={accentColor}
          />
        );
      case "kinetic_runway_deck":
        return (
          <KineticRunwayDeckSection
            key={section.id}
            section={section}
            resolvedPalette={resolvedPalette}
            accentColor={accentColor}
          />
        );
      case "atelier_dissection":
        return (
          <AtelierDissectionSection
            key={section.id}
            section={section}
            resolvedPalette={resolvedPalette}
            accentColor={accentColor}
          />
        );
      case "craft_before_after":
        return (
          <CraftSplitComparatorSection
            key={section.id}
            section={section}
            resolvedPalette={resolvedPalette}
            accentColor={accentColor}
          />
        );
      case "live_fabric_loom":
        return (
          <CollectorPassStudioSection
            key={section.id}
            section={section}
            resolvedPalette={resolvedPalette}
            accentColor={accentColor}
            defaultHolderName={
              showPass?.name || showUser?.displayName || undefined
            }
            defaultSerialCode={showPass?.accessCode || undefined}
          />
        );
      case "horizontal_lookbook_reel":
        return (
          <HorizontalLookbookReelSection key={section.id} section={section} />
        );
      case "interactive_gsm_lab":
        return <InteractiveGsmLabSection key={section.id} section={section} />;
      case "prive_spotlight_cinema":
        return (
          <PriveSpotlightCinemaSection key={section.id} section={section} />
        );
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

      {/* Inline Flagship Campaign Film Modal (ESC closes cleanly) */}
      <EmbeddedTrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        defaultCutId={config.campaignStudio?.featuredCut || "knitx_manifesto"}
        accentColor="#C9A96E"
        brandTitle={config.brandName || "KNITX"}
      />
    </div>
  );
}
