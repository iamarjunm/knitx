"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { HomeSectionItem, ThemePalette } from "@/lib/storefront-config";

interface CraftSplitComparatorSectionProps {
  section: HomeSectionItem;
  resolvedPalette: ThemePalette;
  accentColor: string;
}

type ComparatorMode = "drops_vs_core" | "obsidian_vs_chalk";

interface ModeSpec {
  id: ComparatorMode;
  tabLabel: string;
  leftImage: string;
  leftBadge: string;
  leftTitle: string;
  leftNote: string;
  rightImage: string;
  rightBadge: string;
  rightTitle: string;
  rightNote: string;
}

const MODE_SPECS: Record<ComparatorMode, ModeSpec> = {
  drops_vs_core: {
    id: "drops_vs_core",
    tabLabel: "DROPS vs CORE",
    leftImage: "/images/v12-drop-bomber-studio.jpg",
    leftBadge: "EDITION 01 DROPS",
    leftTitle: "EXPERIMENTAL & 1-OF-1",
    rightImage: "/images/v13-core-jogger-set.jpg",
    rightBadge: "KNITX CORE",
    rightTitle: "PERMANENT CORE WEIGHT",
    leftNote: "Numbered experimental outerwear · Zero restocks",
    rightNote: "Heavyweight combed terry hoodies, crews & joggers",
  },
  obsidian_vs_chalk: {
    id: "obsidian_vs_chalk",
    tabLabel: "OBSIDIAN vs CHALK",
    leftImage: "/images/v13-core-hoodie-obsidian.jpg",
    leftBadge: "WASHED OBSIDIAN",
    leftTitle: "DEEP MINERAL BLACK",
    rightImage: "/images/core/core-hoodie-chalk-bone.jpg",
    rightBadge: "CHALK BONE",
    rightTitle: "RAW ARCHITECTURAL ECRU",
    leftNote: "460 GSM enzyme-dyed dark charcoal-black tone",
    rightNote: "460 GSM unbleached mineral stone chalk tone",
  },
};

const SNAP_PRESETS = [25, 50, 75] as const;

export default function CraftSplitComparatorSection({
  section,
  resolvedPalette,
  accentColor,
}: CraftSplitComparatorSectionProps) {
  const { config } = useStorefrontConfig();
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const [mode, setMode] = useState<ComparatorMode>("drops_vs_core");
  const [split, setSplit] = useState<number>(50);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const rawSpec = MODE_SPECS[mode];
  const activeSpec =
    mode === "drops_vs_core"
      ? { ...rawSpec, rightTitle: `PERMANENT ${gsmRangeLabel}` }
      : rawSpec;

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(95, Math.max(5, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplit((prev) => Math.max(5, prev - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplit((prev) => Math.min(95, prev + 5));
    }
  };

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
        {/* Header + Mode Switcher */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
              <span
                aria-hidden="true"
                style={{ backgroundColor: accentColor }}
                className="h-1.5 w-1.5 shrink-0"
              />
              <span style={{ color: resolvedPalette.muted }}>
                TWO KNITX WORLDS · INTERACTIVE CURTAIN
              </span>
            </div>
            <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
              {section.customTitle?.trim() || "DROPS vs CORE SPLIT CURTAIN"}
            </h2>
            <p
              style={{ color: resolvedPalette.muted }}
              className="mt-2 max-w-xl text-sm leading-relaxed"
            >
              {section.customSubtitle?.trim() ||
                `Drag the divider or use presets to compare KNITX limited capsules against permanent ${gsmRangeLabel} Core essentials.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["drops_vs_core", "obsidian_vs_chalk"] as const).map((key) => {
              const selected = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setMode(key)}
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
                  className="h-10 cursor-pointer border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                >
                  {MODE_SPECS[key].tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Draggable Split Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ borderColor: resolvedPalette.border }}
          className="relative aspect-[4/5] max-h-[600px] w-full cursor-ew-resize overflow-hidden border bg-[#0A0A0A] select-none touch-none sm:aspect-[16/9]"
        >
          {/* Base Layer (Right World) */}
          <img
            src={activeSpec.rightImage}
            alt={activeSpec.rightTitle}
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />

          {/* Right Label Plaque */}
          <div className="pointer-events-none absolute top-4 right-4 z-10 max-w-[44%] border border-white/25 bg-black/80 px-3 py-2 text-right text-white backdrop-blur-sm">
            <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">
              {activeSpec.rightBadge}
            </span>
            <span className="mt-0.5 block font-syne text-xs font-extrabold uppercase sm:text-sm">
              {activeSpec.rightTitle}
            </span>
          </div>

          {/* Clipped Overlay Layer (Left World) */}
          <div
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            className="pointer-events-none absolute inset-0"
          >
            <img
              src={activeSpec.leftImage}
              alt={activeSpec.leftTitle}
              draggable={false}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
            <div className="absolute top-4 left-4 max-w-[44%] border border-white/25 bg-black/80 px-3 py-2 text-white backdrop-blur-sm">
              <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">
                {activeSpec.leftBadge}
              </span>
              <span className="mt-0.5 block font-syne text-xs font-extrabold uppercase sm:text-sm">
                {activeSpec.leftTitle}
              </span>
            </div>
          </div>

          {/* Vertical Divider + Accessible Slider Handle */}
          <div
            style={{ left: `${split}%` }}
            className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_16px_rgba(0,0,0,0.65)]"
          >
            <div
              role="slider"
              tabIndex={0}
              aria-label="Split curtain position percentage"
              aria-valuemin={5}
              aria-valuemax={95}
              aria-valuenow={Math.round(split)}
              onKeyDown={handleSliderKeyDown}
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-2 border-[#0A0A0A] bg-white text-[#0A0A0A] shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Preset Strip + Dual World CTAs */}
        <div
          style={{
            backgroundColor: resolvedPalette.surface,
            borderColor: resolvedPalette.border,
          }}
          className="flex flex-col gap-4 border-x border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{ color: resolvedPalette.muted }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
            >
              SPLIT {Math.round(split)}% / {Math.round(100 - split)}%
            </span>
            {SNAP_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                suppressHydrationWarning
                onClick={() => setSplit(pct)}
                style={
                  Math.round(split) === pct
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
                className="h-8 cursor-pointer border px-2.5 font-mono text-[10px] font-bold uppercase"
              >
                {pct}%
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/drops"
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
                backgroundColor: resolvedPalette.bg,
              }}
              className="inline-flex min-h-[40px] items-center gap-2 border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] hover:opacity-80"
            >
              <span>ENTER DROPS</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/core"
              style={{
                backgroundColor: resolvedPalette.ink,
                color: resolvedPalette.bg,
              }}
              className="inline-flex min-h-[40px] items-center gap-2 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] hover:opacity-90"
            >
              <span>EXPLORE CORE</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
