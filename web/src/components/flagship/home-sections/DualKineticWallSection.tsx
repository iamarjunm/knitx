"use client";

import React from "react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { HomeSectionItem, ThemePalette } from "@/lib/storefront-config";

interface DualKineticWallSectionProps {
  section: HomeSectionItem;
  resolvedPalette: ThemePalette;
  accentColor: string;
}

const DEFAULT_TOP_ITEMS = [
  "KNITX EDITION 01",
  "460 GSM FRENCH TERRY",
  "MONSOON CONCRETE",
  "ZERO DEADSTOCK",
  "CUT TO ORDER IN INDIA",
  "CORE ESSENTIALS",
];

const DEFAULT_BOTTOM_ITEMS = [
  "KX-001 · ARCHITECTURAL OUTERWEAR",
  "100% COMBED DIAGONAL LOOPBACK",
  "ENZYME GARMENT-DYED FINISH",
  "NUMBERED SMALL-BATCH RUNS",
  "HAND-INSPECTED ATELIER DISPATCH",
  "CURATED MINERAL COLORWAYS",
];

export default function DualKineticWallSection({
  section,
  resolvedPalette,
  accentColor,
}: DualKineticWallSectionProps) {
  const { config } = useStorefrontConfig();
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const customHeadline = section.customTitle?.trim();
  const customSub = section.customSubtitle?.trim();

  const topItems = customHeadline
    ? [
        customHeadline.toUpperCase(),
        `${gsmRangeLabel.toUpperCase()} FRENCH TERRY`,
        "ZERO DEADSTOCK",
        customHeadline.toUpperCase(),
        "CORE ESSENTIALS",
        "CUT TO ORDER IN INDIA",
      ]
    : DEFAULT_TOP_ITEMS.map((item) =>
        item.includes("460 GSM")
          ? `${gsmRangeLabel.toUpperCase()} FRENCH TERRY`
          : item
      );

  const bottomItems = customSub
    ? [
        customSub.toUpperCase(),
        "100% COMBED DIAGONAL LOOPBACK",
        "ENZYME GARMENT-DYED FINISH",
        customSub.toUpperCase(),
        "NUMBERED SMALL-BATCH RUNS",
      ]
    : DEFAULT_BOTTOM_ITEMS;

  return (
    <section
      key={section.id}
      aria-label={section.label || "Dual Kinetic Runway Ticker"}
      style={{
        backgroundColor: resolvedPalette.bg,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-hidden border-y select-none"
    >
      {/* Top Track: Monumental Solid + Outlined Poster Typography */}
      <div className="overflow-hidden py-4 sm:py-5">
        <div className="animate-tape-left items-center">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex shrink-0 items-center"
            >
              {topItems.map((item, idx) => {
                const isOutlined = idx % 2 === 1;
                return (
                  <div
                    key={`${dupIdx}-${idx}`}
                    className="flex shrink-0 items-center"
                  >
                    <span
                      style={
                        isOutlined
                          ? {
                              color: "transparent",
                              WebkitTextStroke: `1.5px ${resolvedPalette.ink}`,
                            }
                          : { color: resolvedPalette.ink }
                      }
                      className="font-poster text-4xl leading-none tracking-[0.02em] uppercase whitespace-nowrap sm:text-6xl lg:text-7xl"
                    >
                      {item}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: accentColor }}
                      className="mx-5 inline-block h-2.5 w-2.5 shrink-0 sm:mx-8 sm:h-3 sm:w-3"
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Counter-Scrolling Track: Monospace Atelier Spec Wall */}
      <div
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.muted,
        }}
        className="overflow-hidden border-t py-2.5 sm:py-3"
      >
        <div className="animate-tape-right items-center">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex shrink-0 items-center"
            >
              {bottomItems.map((spec, idx) => (
                <div
                  key={`${dupIdx}-${idx}`}
                  className="flex shrink-0 items-center"
                >
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] whitespace-nowrap sm:text-[11px]">
                    {spec}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{ color: resolvedPalette.ink }}
                    className="mx-5 font-mono text-[10px] opacity-40 sm:mx-7"
                  >
                    /
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
