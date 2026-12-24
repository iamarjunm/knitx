"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Crosshair } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { KineticMaskReveal } from "@/components/flagship/KineticMotionPrimitives";
import type { HomeSectionItem, ThemePalette } from "@/lib/storefront-config";
import { cn } from "@/lib/utils";

interface AtelierDissectionSectionProps {
  section: HomeSectionItem;
  resolvedPalette: ThemePalette;
  accentColor: string;
}

interface DissectionPin {
  id: string;
  xPercent: number;
  yPercent: number;
  headline: string;
  breakdown: string;
  weight: string;
  stitch: string;
  finish: string;
}

interface DissectionSilhouette {
  id: string;
  tabLabel: string;
  serial: string;
  gsmNumeric: number;
  gsmLabel: string;
  image: string;
  href: string;
  ctaLabel: string;
  pins: DissectionPin[];
}

const SILHOUETTES: DissectionSilhouette[] = [
  {
    id: "boxy-hoodie",
    tabLabel: "460 GSM BOXY HOODIE",
    serial: "KX-CORE-01",
    gsmNumeric: 460,
    gsmLabel: "460 GSM",
    image: "/images/core/core-hoodie-chalk-bone.jpg",
    href: "/core/core-kx-01?color=chalk-bone",
    ctaLabel: "INSPECT 460 GSM HOODIE",
    pins: [
      {
        id: "01",
        xPercent: 50,
        yPercent: 21,
        headline: "DOUBLE-LINED SELF-STANDING HOOD",
        breakdown:
          "920 GSM combined double-layer hood architecture with zero drawstrings so the neckline frames cleanly without collapsing.",
        weight: "920 GSM (2X LAYER)",
        stitch: "CONCEALED OVERLOCK",
        finish: "ZERO DRAWSTRING",
      },
      {
        id: "02",
        xPercent: 31,
        yPercent: 36,
        headline: "ARCHITECTURAL DROP SHOULDER",
        breakdown:
          "Extended 22-inch shoulder block engineered to drape cleanly across chest and upper arm without excess bunching.",
        weight: "460 GSM TERRY",
        stitch: "DOUBLE-NEEDLE SEAM",
        finish: "PRE-SHRUNK BLOCK",
      },
      {
        id: "03",
        xPercent: 52,
        yPercent: 48,
        headline: "DIAGONAL LOOPBACK CORE MILLING",
        breakdown:
          "100% combed ring-spun Indian cotton milled in diagonal loopback structure for structured upright drape.",
        weight: "460 GSM LOOPBACK",
        stitch: "CUSTOM KNIT GAUGE",
        finish: "ENZYME SOFTENED",
      },
      {
        id: "04",
        xPercent: 50,
        yPercent: 68,
        headline: "REINFORCED KANGAROO ENTRY",
        breakdown:
          "Bar-tacked pocket corners engineered against sag even under daily carry weight, cleanly recessed into the front panel.",
        weight: "460 GSM BODY",
        stitch: "42-STITCH BAR TACK",
        finish: "TONAL THREAD",
      },
      {
        id: "05",
        xPercent: 28,
        yPercent: 78,
        headline: "DENSE 2X2 ELASTANE-CORE RIB",
        breakdown:
          "High-recovery 540 GSM 2x2 cotton rib cuffs and cropped waist band holding boxy tension wear after wear.",
        weight: "540 GSM RIBBING",
        stitch: "HIGH-RECOVERY 2X2",
        finish: "GARMENT-DYED",
      },
    ],
  },
  {
    id: "studio-sweatshirt",
    tabLabel: "440 GSM STUDIO SWEATSHIRT",
    serial: "KX-CORE-05",
    gsmNumeric: 440,
    gsmLabel: "440 GSM",
    image: "/images/v13-core-sweatshirt-sand.jpg",
    href: "/core/core-kx-05?color=warm-sand",
    ctaLabel: "INSPECT 440 GSM CREW",
    pins: [
      {
        id: "01",
        xPercent: 50,
        yPercent: 25,
        headline: "HIGH-SET MOCK RIB COLLAR",
        breakdown:
          "Dense 28mm collar rib bound with double-needle topstitching to stay flat against the collarbone.",
        weight: "520 GSM COLLAR",
        stitch: "TWIN-NEEDLE BIND",
        finish: "STAY-FLAT NECK",
      },
      {
        id: "02",
        xPercent: 29,
        yPercent: 39,
        headline: "GUSSETED UNDERARM PANEL",
        breakdown:
          "Inserted side-rib panel allows unrestricted reach while preserving a razor-clean boxy torso silhouette.",
        weight: "440 GSM TERRY",
        stitch: "FLATLOCK SEAM",
        finish: "MINERAL PIGMENT",
      },
      {
        id: "03",
        xPercent: 51,
        yPercent: 50,
        headline: "DRY-HAND COMBED FRENCH TERRY",
        breakdown:
          "Zero polyester blend. Breathable unbrushed loopback face with substantial dry structure.",
        weight: "440 GSM COTTON",
        stitch: "3-END FLEECE KNIT",
        finish: "BIO-ENZYME WASH",
      },
      {
        id: "04",
        xPercent: 68,
        yPercent: 63,
        headline: "TONAL WOVEN ARCHIVAL MARK",
        breakdown:
          "Micro-density satin damask label stitched internally and subtly flagged along the lower side seam.",
        weight: "MICRO-WEAVE TAG",
        stitch: "BLIND HEM TACK",
        finish: "SUBTLE BRANDING",
      },
      {
        id: "05",
        xPercent: 48,
        yPercent: 80,
        headline: "CROPPED WAIST BAND TENSION",
        breakdown:
          "Calibrated rib-to-torso ratio pulls the hem gently inward for clean layering over tees or wide-drape joggers.",
        weight: "520 GSM RIBBING",
        stitch: "OVERLOCK + COVER",
        finish: "GARMENT-DYED",
      },
    ],
  },
  {
    id: "kali-bomber",
    tabLabel: "1-OF-1 KALI BOMBER",
    serial: "KX-1O1-01",
    gsmNumeric: 520,
    gsmLabel: "520 GSM",
    image: "/images/v12-drop-bomber-studio.jpg",
    href: "/drops",
    ctaLabel: "VIEW EDITION 01 DROPS",
    pins: [
      {
        id: "01",
        xPercent: 50,
        yPercent: 23,
        headline: "MILLED RIB FLIGHT COLLAR",
        breakdown:
          "Heavyweight structured bomber collar milled specifically for the Edition 01 one-of-one silhouette.",
        weight: "560 GSM RIB",
        stitch: "LOCKSTITCH BIND",
        finish: "MATTE OBSIDIAN",
      },
      {
        id: "02",
        xPercent: 32,
        yPercent: 40,
        headline: "PUCKERED UTILITY SLEEVE",
        breakdown:
          "Tension-gathered sleeve seam geometry engineered for sculptural volume from elbow to cuff.",
        weight: "520 GSM SHELL",
        stitch: "GATHERED FLATLOCK",
        finish: "WATER-REPELLENT",
      },
      {
        id: "03",
        xPercent: 50,
        yPercent: 51,
        headline: "QUILTED THERMAL INTERLINING",
        breakdown:
          "Breathable quilted interior paired with dense cotton-nylon shell for monsoon-grade evening weight.",
        weight: "520 GSM COMPOSITE",
        stitch: "DIAMOND QUILT",
        finish: "SERIALIZED 01/01",
      },
      {
        id: "04",
        xPercent: 66,
        yPercent: 60,
        headline: "CONCEALED STORM WELTS",
        breakdown:
          "Angled welt pockets finished with brushed interior lining and heavy-gauge matte black metal hardware.",
        weight: "METAL ZIPPER",
        stitch: "TRIPLE-STITCH WELT",
        finish: "OXIDIZED HARDWARE",
      },
      {
        id: "05",
        xPercent: 49,
        yPercent: 79,
        headline: "NUMBERED ATELIER PLAQUE",
        breakdown:
          "Hand-stamped edition plaque inside the left lining documenting exact batch serial and atelier origin.",
        weight: "LIMITED 01/01",
        stitch: "HAND-TACKED",
        finish: "CUT TO ORDER",
      },
    ],
  },
];

export default function AtelierDissectionSection({
  section,
  resolvedPalette,
  accentColor,
}: AtelierDissectionSectionProps) {
  const { config } = useStorefrontConfig();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const quoteX = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);

  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const [selectedSilhouetteId, setSelectedSilhouetteId] =
    useState<string>("boxy-hoodie");
  const [activePinIndex, setActivePinIndex] = useState<number>(0);

  const activeSilhouette =
    SILHOUETTES.find((s) => s.id === selectedSilhouetteId) || SILHOUETTES[0];
  const visiblePins = activeSilhouette.pins.slice(0, 4);
  const activePin = visiblePins[activePinIndex] || visiblePins[0];

  const gsmMax = 550;
  const activeBarPct = Math.min(
    100,
    Math.round((activeSilhouette.gsmNumeric / gsmMax) * 100)
  );
  const streetwearPct = Math.round((240 / gsmMax) * 100);
  const retailPct = Math.round((180 / gsmMax) * 100);

  return (
    <section
      key={section.id}
      id="kx-act-craft"
      ref={sectionRef}
      data-kx-chapter="04"
      data-kx-chapter-label="Craft Study"
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-x-clip border-t py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        {/* Scroll-Linked Editorial Pull Quote */}
        <div
          style={{ borderColor: resolvedPalette.border }}
          className="mb-10 overflow-hidden border-b pb-8"
        >
          <motion.p
            style={{
              ...(prefersReduced ? undefined : { x: quoteX }),
              color: resolvedPalette.ink,
            }}
            className="font-editorial text-2xl italic leading-snug will-change-transform sm:text-4xl lg:text-[42px]"
          >
            &ldquo;Weight you feel before you read the label.&rdquo;
          </motion.p>
        </div>

        {/* Header + 3-Silhouette Selector */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em]">
              <Crosshair
                style={{ color: accentColor }}
                className="h-3.5 w-3.5 shrink-0"
              />
              <span className="text-[#5C5A54]">
                04 · GARMENT CRAFT STUDY · {gsmRangeLabel}
              </span>
            </div>
            <KineticMaskReveal delay={0.05}>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase tracking-[-0.02em] sm:text-5xl">
                {section.customTitle?.trim() || "GARMENT CRAFT STUDY"}
              </h2>
            </KineticMaskReveal>
            {section.customSubtitle?.trim() ? (
              <p
                style={{ color: resolvedPalette.muted }}
                className="mt-2 max-w-xl text-sm leading-relaxed"
              >
                {section.customSubtitle.trim()}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SILHOUETTES.map((sil) => {
              const selected = sil.id === activeSilhouette.id;
              return (
                <button
                  key={sil.id}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSelectedSilhouetteId(sil.id);
                    setActivePinIndex(0);
                  }}
                  style={
                    selected
                      ? {
                          backgroundColor: resolvedPalette.ink,
                          color: resolvedPalette.bg,
                          borderColor: resolvedPalette.ink,
                        }
                      : {
                          backgroundColor: resolvedPalette.bg,
                          color: resolvedPalette.ink,
                          borderColor: resolvedPalette.border,
                        }
                  }
                  className="h-10 cursor-pointer border px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors"
                >
                  {sil.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Col Drafting Stage + Live Telemetry Dossier */}
        <div
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
          }}
          className="kx-card grid grid-cols-1 overflow-hidden border lg:grid-cols-12"
        >
          {/* Left (7 cols): Quiet Sunlit Editorial Stage + Numbered Textile Pins */}
          <div
            style={{ backgroundColor: resolvedPalette.surface }}
            className="relative min-h-[420px] overflow-hidden sm:min-h-[540px] lg:col-span-7"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSilhouette.id}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative h-full min-h-[420px] w-full sm:min-h-[540px]"
              >
                <img
                  src={activeSilhouette.image}
                  alt={activeSilhouette.tabLabel}
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
              </motion.div>
            </AnimatePresence>

            <div className="pointer-events-none absolute top-4 left-4 z-20 border border-black/10 bg-white/90 px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0A] backdrop-blur-sm">
              {activeSilhouette.serial} · {activeSilhouette.gsmLabel}
            </div>

            {visiblePins.map((pin, idx) => {
              const isSelected = idx === activePinIndex;
              return (
                <button
                  key={`${activeSilhouette.id}-${pin.id}`}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActivePinIndex(idx)}
                  aria-label={`Inspect detail ${pin.id}: ${pin.headline}`}
                  aria-pressed={isSelected}
                  style={{
                    left: `${pin.xPercent}%`,
                    top: `${pin.yPercent}%`,
                  }}
                  className={cn(
                    "absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border font-mono text-[10px] font-bold shadow-sm transition-transform",
                    isSelected
                      ? "scale-110 border-[#0A0A0A] bg-[#0A0A0A] text-white"
                      : "border-black/20 bg-white/90 text-[#0A0A0A] hover:scale-105 hover:bg-white"
                  )}
                >
                  {isSelected && !prefersReduced ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 animate-ping rounded-full border border-white/65 opacity-60"
                    />
                  ) : null}
                  <span className="relative z-10">{pin.id}</span>
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-4 left-4 z-20 font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
              SELECT 01–04 FOR TEXTILE NOTES
            </div>
          </div>

          {/* Right (5 cols): Editorial Textile Notes */}
          <div className="flex flex-col justify-between gap-6 bg-[#FAF9F7] p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 border-b pb-4" style={{ borderColor: resolvedPalette.border }}>
                <span
                  style={{ color: resolvedPalette.muted }}
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                >
                  CONSTRUCTION NOTES
                </span>
                <div className="flex items-center gap-1.5">
                  {visiblePins.map((pin, idx) => {
                    const active = idx === activePinIndex;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        suppressHydrationWarning
                        onClick={() => setActivePinIndex(idx)}
                        style={
                          active
                            ? {
                                backgroundColor: resolvedPalette.ink,
                                color: resolvedPalette.bg,
                                borderColor: resolvedPalette.ink,
                              }
                            : {
                                backgroundColor: resolvedPalette.surface,
                                color: resolvedPalette.ink,
                                borderColor: resolvedPalette.border,
                              }
                        }
                        className="h-7 w-7 cursor-pointer border font-mono text-[10px] font-bold"
                      >
                        {pin.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSilhouette.id}-${activePin.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="mt-5"
                >
                  <span
                    style={{ color: accentColor }}
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                  >
                    NOTE {activePin.id} · TEXTILE DETAIL
                  </span>
                  <h3 className="mt-1.5 font-syne text-xl leading-tight font-extrabold uppercase sm:text-2xl">
                    {activePin.headline}
                  </h3>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-2.5 text-sm leading-relaxed"
                  >
                    {activePin.breakdown}
                  </p>

                  {/* 3-Cell Spec Strip */}
                  <div
                    style={{ borderColor: resolvedPalette.border }}
                    className="mt-5 grid grid-cols-3 gap-2 border-y py-3.5 font-mono text-[9px] uppercase tracking-[0.12em]"
                  >
                    <div>
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="block"
                      >
                        WEIGHT
                      </span>
                      <span className="mt-1 block font-bold">
                        {activePin.weight}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="block"
                      >
                        STITCH
                      </span>
                      <span className="mt-1 block font-bold">
                        {activePin.stitch}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="block"
                      >
                        FINISH
                      </span>
                      <span className="mt-1 block font-bold">
                        {activePin.finish}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Animated GSM Comparison Bars */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                  <span>TEXTILE DENSITY BENCHMARK</span>
                  <span>{activeSilhouette.gsmLabel}</span>
                </div>

                <div className="space-y-2.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <div>
                    <div className="mb-1 flex justify-between font-bold">
                      <span>KNITX ({activeSilhouette.serial})</span>
                      <span>{activeSilhouette.gsmLabel}</span>
                    </div>
                    <div
                      style={{ backgroundColor: resolvedPalette.surface }}
                      className="h-2.5 w-full overflow-hidden"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${activeBarPct}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        style={{ backgroundColor: resolvedPalette.ink }}
                        className="h-full"
                      />
                    </div>
                  </div>

                  <div>
                    <div
                      style={{ color: resolvedPalette.muted }}
                      className="mb-1 flex justify-between"
                    >
                      <span>STANDARD STREETWEAR</span>
                      <span>240 GSM</span>
                    </div>
                    <div
                      style={{ backgroundColor: resolvedPalette.surface }}
                      className="h-2 w-full overflow-hidden"
                    >
                      <div
                        style={{
                          width: `${streetwearPct}%`,
                          backgroundColor: resolvedPalette.muted,
                        }}
                        className="h-full opacity-55"
                      />
                    </div>
                  </div>

                  <div>
                    <div
                      style={{ color: resolvedPalette.muted }}
                      className="mb-1 flex justify-between"
                    >
                      <span>MASS RETAIL FLEECE</span>
                      <span>180 GSM</span>
                    </div>
                    <div
                      style={{ backgroundColor: resolvedPalette.surface }}
                      className="h-2 w-full overflow-hidden"
                    >
                      <div
                        style={{
                          width: `${retailPct}%`,
                          backgroundColor: resolvedPalette.muted,
                        }}
                        className="h-full opacity-35"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={activeSilhouette.href}
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90"
              >
                <span>{activeSilhouette.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
