"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { HomeSectionItem, ThemePalette } from "@/lib/storefront-config";

interface CollectorPassStudioSectionProps {
  section: HomeSectionItem;
  resolvedPalette: ThemePalette;
  accentColor: string;
  defaultHolderName?: string;
  defaultSerialCode?: string;
}

type PassTier = "CORE WARDROBE" | "EDITION 01 DROPS" | "FULL ACCESS";

const PASS_TIERS: PassTier[] = [
  "CORE WARDROBE",
  "EDITION 01 DROPS",
  "FULL ACCESS",
];

export default function CollectorPassStudioSection({
  section,
  resolvedPalette,
  accentColor,
  defaultHolderName,
  defaultSerialCode,
}: CollectorPassStudioSectionProps) {
  const { config } = useStorefrontConfig();
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const [holderName, setHolderName] = useState<string>(
    defaultHolderName?.trim() || ""
  );
  const [tier, setTier] = useState<PassTier>("FULL ACCESS");
  const [tilt, setTilt] = useState<{ rx: number; ry: number; mx: number; my: number }>({
    rx: 0,
    ry: 0,
    mx: 50,
    my: 50,
  });

  useEffect(() => {
    if (defaultHolderName?.trim()) {
      setHolderName((prev) => prev || defaultHolderName.trim());
    }
  }, [defaultHolderName]);

  const engravedName = (holderName.trim() || "COLLECTOR EDITION").toUpperCase();
  const serialCode = (defaultSerialCode?.trim() || "KX-01-0108").toUpperCase();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
  };

  return (
    <section
      key={section.id}
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="overflow-x-clip border-t py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left (5 cols): Live Name Engraving + Tier Toggle + Waitlist CTA */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span style={{ color: resolvedPalette.muted }}>
                  SERIALIZED HOUSE MEMBERSHIP · 3D PREVIEW
                </span>
              </div>
              <h2 className="kx-display mt-2 font-syne text-3xl font-extrabold uppercase sm:text-5xl">
                {section.customTitle?.trim() || "3D COLLECTOR PASS STUDIO"}
              </h2>
              <p
                style={{ color: resolvedPalette.muted }}
                className="mt-3 text-sm leading-relaxed"
              >
                {section.customSubtitle?.trim() ||
                  "Engrave your holder name to preview a brushed obsidian KNITX Collector Pass with serialized waitlist & drop routing."}
              </p>
            </div>

            <div
              style={{
                backgroundColor: resolvedPalette.bg,
                borderColor: resolvedPalette.border,
              }}
              className="space-y-4 border p-5"
            >
              <div>
                <label
                  htmlFor="kx-pass-holder-input"
                  style={{ color: resolvedPalette.muted }}
                  className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                >
                  ENGRAVE HOLDER NAME
                </label>
                <input
                  id="kx-pass-holder-input"
                  type="text"
                  suppressHydrationWarning
                  maxLength={28}
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="ENTER YOUR NAME OR HANDLE"
                  style={{
                    backgroundColor: resolvedPalette.surface,
                    borderColor: resolvedPalette.border,
                    color: resolvedPalette.ink,
                  }}
                  className="h-11 w-full border px-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em]"
                />
              </div>

              <div>
                <span
                  style={{ color: resolvedPalette.muted }}
                  className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                >
                  SELECT ROUTING TIER
                </span>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {PASS_TIERS.map((entry) => {
                    const active = tier === entry;
                    return (
                      <button
                        key={entry}
                        type="button"
                        suppressHydrationWarning
                        onClick={() => setTier(entry)}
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
                        className="h-9 cursor-pointer border px-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em]"
                      >
                        {entry}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#waitlist"
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="inline-flex min-h-[44px] items-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] hover:opacity-90"
              >
                <span>JOIN WAITLIST FOR PASS</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/profile"
                style={{
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.ink,
                  backgroundColor: resolvedPalette.bg,
                }}
                className="inline-flex min-h-[44px] items-center border px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] hover:opacity-80"
              >
                OPEN PROFILE
              </Link>
            </div>
          </div>

          {/* Right (7 cols): Interactive 3D-Tilt Brushed Obsidian Collector Pass */}
          <div className="flex items-center justify-center lg:col-span-7">
            <div
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                perspective: "1100px",
              }}
              className="w-full max-w-[560px]"
            >
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition:
                    tilt.rx === 0 && tilt.ry === 0
                      ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
                      : "transform 0.08s linear",
                  backgroundImage:
                    "linear-gradient(135deg, #16161A 0%, #08080A 45%, #1D1D22 100%)",
                }}
                className="relative overflow-hidden border border-white/20 p-6 text-white shadow-[0_28px_70px_rgba(0,0,0,0.38)] sm:p-9"
              >
                {/* Cursor-Tracking Specular Metallic Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.16), transparent 55%)`,
                  }}
                />

                {/* Subtle Architectural Grid Lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #fff 0, #fff 1px, transparent 1px, transparent 36px)",
                  }}
                />

                <div className="relative z-10 flex min-h-[260px] flex-col justify-between gap-8 sm:min-h-[300px]">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-white/75">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: accentColor }}
                          className="h-2 w-2"
                        />
                        <span>KNITX STUDIO PASS</span>
                      </span>
                      <div className="mt-1 font-poster text-3xl leading-none uppercase tracking-[0.04em] text-white sm:text-4xl">
                        KNITX INDIA
                      </div>
                    </div>

                    <div className="border border-white/25 bg-white/5 px-3 py-1.5 text-right font-mono">
                      <span className="block text-[8px] uppercase tracking-[0.2em] text-white/60">
                        SERIAL NO.
                      </span>
                      <span className="text-xs font-bold tracking-[0.16em] tabular-nums text-white">
                        {serialCode}
                      </span>
                    </div>
                  </div>

                  {/* Center Engraved Holder Name */}
                  <div className="border-y border-white/15 py-5">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-white/55">
                      REGISTERED HOLDER
                    </span>
                    <div className="mt-1.5 truncate font-syne text-2xl font-extrabold uppercase tracking-[0.04em] text-white sm:text-3xl">
                      {engravedName}
                    </div>
                  </div>

                  {/* Bottom Woven Garment Label Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/75">
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{tier}</span>
                    </span>
                    <span>
                      {gsmRangeLabel.toUpperCase()} ATELIER · NUMBERED EDITION
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
