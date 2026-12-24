"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Layers } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  KineticMaskReveal,
  MagneticButton,
} from "@/components/flagship/KineticMotionPrimitives";
import type { HomeSectionItem } from "@/lib/storefront-config";
import { cn } from "@/lib/utils";

interface GsmTierSpec {
  id: "summer_jersey" | "forever_rib" | "heavy_terry";
  label: string;
  shortTitle: string;
  minGsm: number;
  maxGsm: number;
  weaveName: string;
  description: string;
  silhouettes: string;
  structure: number;
  breathability: number;
  drape: number;
  yarnSpacing: number;
  yarnStroke: number;
}

const GSM_TIERS: GsmTierSpec[] = [
  {
    id: "summer_jersey",
    label: "Summer Jersey",
    shortTitle: "SUMMER JERSEY",
    minGsm: 220,
    maxGsm: 260,
    weaveName: "Dry-Hand Single Jersey · Open Breathable Gauge",
    description:
      "Combed ring-spun Indian single jersey knitted with crisp airflow channels for humid summers while holding a clean boxy collar and shoulder line.",
    silhouettes: "Oversized Tees · Structured Studio Caps",
    structure: 68,
    breathability: 96,
    drape: 78,
    yarnSpacing: 22,
    yarnStroke: 2.2,
  },
  {
    id: "forever_rib",
    label: "Forever Rib Knit",
    shortTitle: "FOREVER RIB KNIT",
    minGsm: 300,
    maxGsm: 340,
    weaveName: "Interlock Rib Architecture · High-Recovery Tension",
    description:
      "Balanced all-season knit density with elastane-core rib recovery engineered for everyday rotation, retaining tension wash after wash.",
    silhouettes: "Midweight Crewnecks · Cushion Rib Socks",
    structure: 84,
    breathability: 78,
    drape: 88,
    yarnSpacing: 15,
    yarnStroke: 3.1,
  },
  {
    id: "heavy_terry",
    label: "Heavyweight Terry",
    shortTitle: "HEAVYWEIGHT TERRY",
    minGsm: 400,
    maxGsm: 460,
    weaveName: "Diagonal Loopback French Terry · Architectural Density",
    description:
      "Tightly packed diagonal loopback interior milled exclusively for KNITX Core winter silhouettes—sculptural drape that stands cleanly on the body.",
    silhouettes: "Boxy Hoodies · Studio Sweatshirts · Heavyweight Joggers",
    structure: 98,
    breathability: 58,
    drape: 96,
    yarnSpacing: 10,
    yarnStroke: 4.1,
  },
];

export default function InteractiveGsmLabSection({
  section,
}: {
  section: HomeSectionItem;
}) {
  const { config, resolvedPalette } = useStorefrontConfig();
  const [activeTierId, setActiveTierId] =
    useState<GsmTierSpec["id"]>("heavy_terry");

  const activeTier =
    GSM_TIERS.find((t) => t.id === activeTierId) || GSM_TIERS[2];
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const tierRangeText = `${activeTier.minGsm}–${activeTier.maxGsm} GSM`;

  const gridOffsets: number[] = [];
  for (let pos = 12; pos <= 228; pos += activeTier.yarnSpacing) {
    gridOffsets.push(pos);
  }

  return (
    <section
      id="kx-interactive-gsm-lab"
      data-kx-chapter="04B"
      data-kx-chapter-label="Fabric & GSM Lab"
      style={{
        backgroundColor: resolvedPalette.bg,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-x-clip border-t py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        {/* Header + Active Storefront GSM Pill */}
        <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div
              style={{ color: resolvedPalette.muted }}
              className="inline-flex flex-wrap items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em]"
            >
              <Layers className="h-3.5 w-3.5" style={{ color: resolvedPalette.ink }} />
              <span>INTERACTIVE FABRIC &amp; GSM WEAVE LAB</span>
              <span
                style={{
                  borderColor: resolvedPalette.border,
                  backgroundColor: resolvedPalette.surface,
                  color: resolvedPalette.ink,
                }}
                className="rounded-full border px-2.5 py-0.5 text-[9.5px]"
              >
                ACTIVE CORE RANGE: {gsmRangeLabel}
              </span>
            </div>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-3 text-3xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
                <span className="font-syne font-extrabold uppercase">
                  {section.customTitle?.trim() || "FEEL THE"}
                </span>{" "}
                <span
                  style={{ color: resolvedPalette.muted }}
                  className="font-editorial font-normal italic"
                >
                  Weave Density.
                </span>
              </h2>
            </KineticMaskReveal>
          </div>

          <MagneticButton
            href={section.customCtaHref?.trim() || "/core"}
            variant="dark"
            cursorLabel="CORE"
          >
            <span>{section.customCtaLabel?.trim() || "Shop KNITX Core"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        {/* Interactive 3-Tier Switcher */}
        <div
          id="kx-gsm-lab-tiers"
          className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {GSM_TIERS.map((tier) => {
            const selected = tier.id === activeTier.id;
            const rangeLabel = `${tier.minGsm}–${tier.maxGsm} GSM`;
            return (
              <button
                key={tier.id}
                type="button"
                suppressHydrationWarning
                data-gsm-tier={tier.id}
                aria-pressed={selected}
                onClick={() => setActiveTierId(tier.id)}
                className={cn(
                  "group relative flex cursor-pointer flex-col items-start rounded-xl border p-5 text-left transition-all duration-300",
                  selected
                    ? "border-[#0E0E10] bg-[#0E0E10] text-[#F5F0E8] shadow-[0_14px_34px_rgba(14,14,16,0.16)]"
                    : "border-black/10 bg-white/80 text-[#0E0E10] hover:border-black/40"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[10px] font-bold uppercase tracking-[0.2em]",
                    selected ? "text-[#C9A96E]" : "text-[#6B675E]"
                  )}
                >
                  {rangeLabel}
                </span>
                <span className="mt-1.5 font-syne text-base font-extrabold uppercase tracking-tight">
                  {tier.label}
                </span>
                <span
                  className={cn(
                    "mt-1 text-xs",
                    selected ? "text-white/75" : "text-[#5C5A54]"
                  )}
                >
                  {tier.silhouettes}
                </span>
              </button>
            );
          })}
        </div>

        {/* 12-Col Weave Zoom Loupe + Spec Telemetry */}
        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-black/10 bg-[#FAF9F7] p-6 shadow-[0_18px_48px_rgba(14,14,16,0.05)] sm:p-10 lg:grid-cols-12">
          {/* Left (5 cols): Live Animated SVG Weave-Density Zoom Loupe */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="relative flex h-[260px] w-[260px] items-center justify-center rounded-full border-2 border-[#0E0E10] bg-[#131316] p-3 shadow-[0_24px_60px_rgba(14,14,16,0.22)] sm:h-[300px] sm:w-[300px]">
              <svg
                aria-label={`${activeTier.label} microscopic yarn weave density simulation`}
                viewBox="0 0 240 240"
                className="h-full w-full overflow-hidden rounded-full"
              >
                <defs>
                  <radialGradient id="kx-loupe-glow" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#070709" stopOpacity="0.05" />
                  </radialGradient>
                </defs>
                <rect width="240" height="240" fill="#131316" />
                <AnimatePresence mode="wait">
                  <motion.g
                    key={activeTier.id}
                    initial={{ opacity: 0.25, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25, scale: 1.04 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: "120px 120px" }}
                  >
                    {gridOffsets.map((y) => (
                      <line
                        key={`h-${y}`}
                        x1="0"
                        y1={y}
                        x2="240"
                        y2={y}
                        stroke="#E7DFD3"
                        strokeOpacity="0.55"
                        strokeWidth={activeTier.yarnStroke}
                        strokeDasharray={`${activeTier.yarnSpacing * 0.7} ${activeTier.yarnSpacing * 0.3}`}
                      />
                    ))}
                    {gridOffsets.map((x) => (
                      <line
                        key={`v-${x}`}
                        x1={x}
                        y1="0"
                        x2={x}
                        y2="240"
                        stroke="#C9A96E"
                        strokeOpacity="0.48"
                        strokeWidth={activeTier.yarnStroke * 0.85}
                        strokeDasharray={`${activeTier.yarnSpacing * 0.55} ${activeTier.yarnSpacing * 0.45}`}
                      />
                    ))}
                  </motion.g>
                </AnimatePresence>
                <rect width="240" height="240" fill="url(#kx-loupe-glow)" />
                <circle
                  cx="120"
                  cy="120"
                  r="116"
                  fill="none"
                  stroke="#C9A96E"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* Loupe Magnification Chip */}
              <div className="pointer-events-none absolute -bottom-3 rounded-full border border-[#0E0E10] bg-[#FAF9F7] px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0E0E10] shadow-xs">
                12× WEAVE LOUPE · {tierRangeText}
              </div>
            </div>
          </div>

          {/* Right (7 cols): Live Animated Meters & Mill Notes */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTier.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6B675E]">
                  {activeTier.weaveName}
                </span>
                <h3
                  data-testid="kx-gsm-lab-active-title"
                  className="mt-2 font-editorial text-3xl italic text-[#0E0E10] sm:text-4xl"
                >
                  {activeTier.label} — {tierRangeText}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C5A54]">
                  {activeTier.description}
                </p>

                {/* Animated Structure / Breathability / Drape Meters */}
                <div className="mt-7 space-y-4 border-t border-black/10 pt-6">
                  {[
                    { label: "STRUCTURE & WEIGHT", value: activeTier.structure },
                    { label: "AIRFLOW & BREATHABILITY", value: activeTier.breathability },
                    { label: "ARCHITECTURAL DRAPE", value: activeTier.drape },
                  ].map((meter) => (
                    <div key={meter.label}>
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                        <span className="text-[#5C5A54]">{meter.label}</span>
                        <span className="tabular-nums text-[#0E0E10]">
                          {meter.value} / 100
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${meter.value}%` }}
                          transition={{
                            duration: 0.55,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full bg-[#0E0E10]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
