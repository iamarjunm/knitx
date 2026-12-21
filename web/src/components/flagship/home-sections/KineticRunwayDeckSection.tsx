"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { HomeSectionItem, ThemePalette } from "@/lib/storefront-config";
import { cn } from "@/lib/utils";

interface KineticRunwayDeckSectionProps {
  section: HomeSectionItem;
  resolvedPalette: ThemePalette;
  accentColor: string;
}

interface RunwayLook {
  index: string;
  tag: string;
  title: string;
  spec: string;
  summary: string;
  image: string;
  href: string;
}

const RUNWAY_LOOKS: RunwayLook[] = [
  {
    index: "01",
    tag: "CORE ESSENTIAL",
    title: "460 GSM BOXY HOODIE",
    spec: "WASHED OBSIDIAN · 460 GSM FRENCH TERRY",
    summary:
      "Self-supporting double-lined hood with zero drawstrings, drop shoulder, and dense 2x2 ribbed cuffs.",
    image: "/images/v13-core-hoodie-obsidian.jpg",
    href: "/core/core-kx-01?color=washed-obsidian",
  },
  {
    index: "02",
    tag: "1-OF-1 EDITION",
    title: "KALI ARCHIVE BOMBER",
    spec: "NUMBERED 01/01 · HAND-CUT OUTERWEAR",
    summary:
      "One-of-one studio outerwear engineered with reinforced seam architecture and serial-numbered provenance.",
    image: "/images/v12-drop-bomber-studio.jpg",
    href: "/drops",
  },
  {
    index: "03",
    tag: "CORE ESSENTIAL",
    title: "CHALK BONE PULLOVER",
    spec: "CHALK BONE · ENZYME MINERAL WASH",
    summary:
      "Pre-shrunk architectural fleece dyed in small mineral batches with tonal woven KNITX house branding.",
    image: "/images/core/core-hoodie-chalk-bone.jpg",
    href: "/core/core-kx-01?color=chalk-bone",
  },
  {
    index: "04",
    tag: "EDITION 01",
    title: "MONSOON SILHOUETTE",
    spec: "LIMITED CAPSULE · CUT TO ORDER",
    summary:
      "Experimental small-batch proportion study cut strictly per claim inside our Indian atelier.",
    image: "/images/v13-drops-shadow-runway.jpg",
    href: "/drops",
  },
  {
    index: "05",
    tag: "CORE PAIRING",
    title: "MONOCHROME JOGGER SET",
    spec: "CORE · MATCHED DYE-LOT",
    summary:
      "Wide-drape 400 GSM fleece jogger calibrated to match Core hoodies and sweatshirts in exact dye lots.",
    image: "/images/v13-core-jogger-set.jpg",
    href: "/core#monochrome-set",
  },
];

export default function KineticRunwayDeckSection({
  section,
  resolvedPalette,
  accentColor,
}: KineticRunwayDeckSectionProps) {
  const { config } = useStorefrontConfig();
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const [activeIndex, setActiveIndex] = useState(0);
  const rawLook = RUNWAY_LOOKS[activeIndex] || RUNWAY_LOOKS[0];
  const activeLook =
    rawLook.index === "05"
      ? { ...rawLook, spec: `${gsmRangeLabel} · MATCHED DYE-LOT` }
      : rawLook;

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
        {/* Header */}
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
              <span
                aria-hidden="true"
                style={{ backgroundColor: accentColor }}
                className="h-1.5 w-1.5 shrink-0"
              />
              <span style={{ color: resolvedPalette.muted }}>
                INTERACTIVE LOOKBOOK · 05 SILHOUETTES
              </span>
            </div>
            <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
              {section.customTitle?.trim() || "EXPANDING RUNWAY CURTAIN"}
            </h2>
          </div>
          <p
            style={{ color: resolvedPalette.muted }}
            className="max-w-md text-sm leading-relaxed"
          >
            {section.customSubtitle?.trim() ||
              "Hover or select any look plate to expand the full garment dossier across Edition 01 Drops and KNITX Core."}
          </p>
        </div>

        {/* Desktop (lg+): 5-Panel Expanding Accordion */}
        <div className="hidden h-[520px] gap-2 lg:flex">
          {RUNWAY_LOOKS.map((look, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={look.index}
                role="button"
                tabIndex={0}
                suppressHydrationWarning
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                aria-expanded={isActive}
                aria-label={`Inspect look ${look.index}: ${look.title}`}
                style={{ borderColor: resolvedPalette.border }}
                className={cn(
                  "group relative cursor-pointer overflow-hidden border bg-[#0A0A0A] text-white transition-[flex] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive ? "flex-[4.2]" : "flex-[0.85]"
                )}
              >
                <img
                  src={look.image}
                  alt={look.title}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700",
                    isActive
                      ? "scale-[1.02] opacity-100"
                      : "scale-100 opacity-60 grayscale-[30%]"
                  )}
                />

                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500",
                    isActive
                      ? "bg-gradient-to-t from-black/90 via-black/30 to-black/20"
                      : "bg-black/55"
                  )}
                />

                {/* Compressed Vertical Spine */}
                {!isActive ? (
                  <div className="relative z-10 flex h-full flex-col items-center justify-between py-6">
                    <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-white/80">
                      {look.index}
                    </span>
                    <span
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/85 whitespace-nowrap"
                    >
                      {look.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-white/50"
                    />
                  </div>
                ) : (
                  /* Expanded Dossier */
                  <motion.div
                    key={`look-dossier-${look.index}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: "easeOut" }}
                    className="relative z-10 flex h-full flex-col justify-between p-7"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 border border-white/25 bg-black/65 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] backdrop-blur-sm">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: accentColor }}
                          className="h-1.5 w-1.5"
                        />
                        <span>
                          {look.index} · {look.tag}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
                        {look.spec}
                      </span>
                    </div>

                    <div className="max-w-xl">
                      <h3 className="font-poster text-4xl leading-[0.9] uppercase tracking-[0.02em] text-white xl:text-5xl">
                        {look.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                        {look.summary}
                      </p>
                      <div className="mt-5">
                        <Link
                          href={look.href}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[42px] items-center gap-2 bg-white px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-90"
                        >
                          <span>EXPLORE LOOK</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile / Tablet (< lg): Touch Switcher + Active Look Card */}
        <div className="space-y-4 lg:hidden">
          <div className="grid grid-cols-5 gap-1.5">
            {RUNWAY_LOOKS.map((look, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={look.index}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActiveIndex(idx)}
                  style={
                    selected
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
                  className="h-10 cursor-pointer border font-mono text-[11px] font-bold uppercase tracking-[0.14em]"
                >
                  {look.index}
                </button>
              );
            })}
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="relative aspect-[4/5] overflow-hidden border bg-[#0A0A0A] text-white sm:aspect-[16/10]"
          >
            <img
              src={activeLook.image}
              alt={activeLook.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-white/80">
                {activeLook.index} · {activeLook.tag}
              </span>
              <h3 className="mt-1.5 font-poster text-3xl leading-[0.9] uppercase text-white">
                {activeLook.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/80">
                {activeLook.summary}
              </p>
              <Link
                href={activeLook.href}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 bg-white px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A]"
              >
                <span>EXPLORE LOOK</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
