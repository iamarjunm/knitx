"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import type { DropCampaign, Product } from "@/lib/types";
import { formatInr } from "@/lib/utils";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { useVault } from "@/context/VaultContext";
import {
  buildFlagshipTimeline,
  cleanFlagshipText,
  formatDropEditionLabel,
  getFlagshipCleanImage,
} from "@/lib/flagship-media";

interface FlagshipArchiveClientProps {
  drop: DropCampaign;
  products: Product[];
  candidateCount: number;
}

function cleanLabel(raw: string): string {
  return cleanFlagshipText(raw).trim();
}

export default function FlagshipArchiveClient({
  drop,
  products,
  candidateCount,
}: FlagshipArchiveClientProps) {
  const { config } = useStorefrontConfig();
  const { isVaultUnlocked } = useVault();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const priveConfig = config.subBrands?.prive;
  const privePalette = useMemo(
    () => ({
      bg: priveConfig?.palette?.bg || "#070709",
      surface: priveConfig?.palette?.surface || "#111114",
      ink: priveConfig?.palette?.ink || "#F5F0E8",
      muted: priveConfig?.palette?.muted || "#9D9589",
      accent: priveConfig?.palette?.accent || "#C9A96E",
      accentForeground: priveConfig?.palette?.accentForeground || "#070709",
      border: priveConfig?.palette?.border || "#262320",
    }),
    [priveConfig?.palette]
  );

  const canOpenDropProducts =
    (mounted && isVaultUnlocked) ||
    (mounted && config.dropPhase === "live") ||
    drop.phase === "live";

  const accent = privePalette.accent;
  const activeDropNumber =
    mounted && config.activeDropNumber
      ? config.activeDropNumber
      : drop.dropNumber;
  const activeDropTitle =
    mounted && config.activeDropTitle ? config.activeDropTitle : drop.title;

  const editionLabel = formatDropEditionLabel(activeDropNumber);
  const cleanDropTitle = cleanLabel(activeDropTitle);

  const timeline = useMemo(
    () =>
      buildFlagshipTimeline(
        activeDropNumber,
        cleanDropTitle,
        candidateCount
      ),
    [activeDropNumber, cleanDropTitle, candidateCount]
  );

  const revealedPieces = useMemo(
    () => products.filter((product) => !product.isMystery).slice(0, 4),
    [products]
  );

  const oneOfOneCount = useMemo(
    () => products.filter((product) => product.tier === "one-of-one").length,
    [products]
  );

  const smallBatchCount = useMemo(
    () => products.filter((product) => product.tier === "small-batch").length,
    [products]
  );

  return (
    <div
      className="min-h-screen overflow-x-clip"
      style={
        {
          backgroundColor: privePalette.bg,
          color: privePalette.ink,
          "--flagship-accent": accent,
        } as React.CSSProperties
      }
    >
      {/* Privé Luxury Architectural Header */}
      <header
        style={{ backgroundColor: privePalette.bg, borderColor: privePalette.border }}
        className="border-b py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 items-end gap-8 sm:gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div
                style={{ color: privePalette.accent }}
                className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase sm:tracking-[0.22em]"
              >
                <span className="inline-block h-2 w-2 shrink-0 bg-[var(--flagship-accent)]" />
                <span>
                  {priveConfig?.name || "KNITX PRIVÉ"} · EDITION CALENDAR · ARCHIVE
                </span>
              </div>

              <h1 className="mt-4 font-editorial text-[40px] leading-[0.94] font-normal italic tracking-[-0.01em] break-words sm:text-6xl lg:text-[80px]">
                Editions &amp; Archive
              </h1>

              <p
                style={{ color: privePalette.muted }}
                className="mt-5 max-w-2xl font-sans text-sm leading-relaxed sm:mt-6 sm:text-base"
              >
                Every KNITX Privé edition is issued sequentially and permanently
                retired once allocated. Explore private drops, community
                ballots, creator residencies, alongside the standalone KNITX
                Core essentials house.
              </p>
            </div>

            {/* Active Edition Spec Ledger */}
            <aside className="lg:col-span-4">
              <div
                style={{
                  backgroundColor: privePalette.surface,
                  borderColor: privePalette.border,
                }}
                className="border"
              >
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-3 border-b px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <span
                    style={{ color: privePalette.muted }}
                    className="shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                  >
                    ACTIVE EDITION
                  </span>
                  <span className="text-right font-mono text-[11px] font-semibold tracking-[0.14em] uppercase">
                    {editionLabel}
                  </span>
                </div>
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-3 border-b px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <span
                    style={{ color: privePalette.muted }}
                    className="shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                  >
                    CURRENT TITLE
                  </span>
                  <span className="truncate text-right font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
                    {cleanDropTitle}
                  </span>
                </div>
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-3 border-b px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <span
                    style={{ color: privePalette.muted }}
                    className="shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                  >
                    EDITION PIECES
                  </span>
                  <span className="text-right font-mono text-[10px] tracking-[0.12em] uppercase sm:text-[11px] sm:tracking-[0.14em]">
                    {String(products.length).padStart(2, "0")} TOTAL ·{" "}
                    {String(oneOfOneCount).padStart(2, "0")} 1-OF-1 ·{" "}
                    {String(smallBatchCount).padStart(2, "0")} BATCH
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
                  <span
                    style={{ color: privePalette.muted }}
                    className="shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                  >
                    CORE HOUSE
                  </span>
                  <span
                    style={{ color: privePalette.accent }}
                    className="text-right font-mono text-[11px] font-semibold tracking-[0.14em] uppercase"
                  >
                    OPEN STANDALONE
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {/* Sequential 4-Stage Editions & Core Pipeline */}
      <section
        style={{ backgroundColor: privePalette.bg, borderColor: privePalette.border }}
        className="border-b"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div
            style={{ borderColor: privePalette.border }}
            className="flex items-center justify-between border-b py-5"
          >
            <span
              style={{ color: privePalette.muted }}
              className="font-mono text-[10px] tracking-[0.22em] uppercase"
            >
              SEQUENTIAL RELEASE PIPELINE
            </span>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
              {String(timeline.length).padStart(2, "0")} STAGES
            </span>
          </div>

          {config.siteAccess?.pageLayouts?.archive === "vault_index" ? (
            <div className="overflow-x-auto py-4">
              <table className="w-full border-collapse text-left font-mono text-[11px]">
                <thead>
                  <tr
                    style={{
                      borderColor: privePalette.border,
                      color: privePalette.muted,
                    }}
                    className="border-b text-[10px] uppercase tracking-[0.16em]"
                  >
                    <th className="py-3 pr-4">No.</th>
                    <th className="py-3 pr-4">Edition</th>
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: privePalette.border }} className="divide-y">
                  {timeline.map((item, idx) => (
                    <tr
                      key={item.id}
                      style={{ borderColor: privePalette.border }}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="py-4 pr-4 tabular-nums opacity-60">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-4 pr-4 font-semibold uppercase tracking-[0.12em]">
                        {item.editionLabel}
                      </td>
                      <td className="py-4 pr-4 font-editorial text-xl italic">
                        {cleanLabel(item.title)}
                      </td>
                      <td
                        style={{ color: privePalette.accent }}
                        className="py-4 pr-4 uppercase tracking-[0.14em]"
                      >
                        {item.timingLabel}
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1 uppercase tracking-[0.14em] underline underline-offset-4 hover:opacity-75"
                        >
                          <span>{item.cta}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
          <div>
            {timeline.map((item, idx) => {
              const isActive = item.status === "active";
              const isCore = item.status === "core";
              const isVoting = item.status === "voting";
              const indexCode = String(idx + 1).padStart(2, "0");

              return (
                <article
                  key={item.id}
                  style={{ borderColor: privePalette.border }}
                  className="grid grid-cols-1 items-center gap-8 border-b py-10 last:border-b-0 sm:py-14 lg:grid-cols-12 lg:gap-10"
                >
                  {/* Stage Index & Status Indicator */}
                  <div className="space-y-3 lg:col-span-3">
                    <p
                      style={{ color: privePalette.ink }}
                      className="font-editorial text-5xl leading-none italic sm:text-6xl"
                    >
                      {indexCode}
                    </p>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase">
                      {item.editionLabel}
                    </p>
                    <div
                      style={{
                        backgroundColor: privePalette.surface,
                        borderColor: privePalette.border,
                      }}
                      className="inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase"
                    >
                      <span
                        className="inline-block h-1.5 w-1.5"
                        style={{
                          backgroundColor: isActive
                            ? privePalette.accent
                            : isCore || isVoting
                              ? privePalette.ink
                              : privePalette.muted,
                        }}
                      />
                      <span
                        style={{
                          color: isActive ? privePalette.accent : privePalette.ink,
                        }}
                      >
                        {item.timingLabel}
                      </span>
                    </div>
                  </div>

                  {/* Gallery Frame */}
                  <div className="lg:col-span-4">
                    <div
                      style={{
                        backgroundColor: privePalette.surface,
                        borderColor: privePalette.border,
                      }}
                      className="relative aspect-[4/3] w-full overflow-hidden border"
                    >
                      <Image
                        src={getFlagshipCleanImage(item.image, idx)}
                        alt={cleanLabel(item.title)}
                        fill
                        sizes="(max-width: 1024px) 100vw, 32vw"
                        className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  {/* Edition Copy & Navigation CTA */}
                  <div className="lg:col-span-5 lg:pl-4">
                    <h2 className="font-editorial text-3xl leading-[1.02] italic tracking-[-0.01em] sm:text-4xl">
                      {cleanLabel(item.title)}
                    </h2>

                    <p
                      style={{ color: privePalette.accent }}
                      className="mt-3 font-mono text-[11px] tracking-[0.14em] uppercase"
                    >
                      {cleanLabel(item.summary)}
                    </p>

                    <p
                      style={{ color: privePalette.muted }}
                      className="mt-3 max-w-lg font-sans text-sm leading-relaxed"
                    >
                      {cleanLabel(item.note)}
                    </p>

                    <div className="mt-7">
                      <Link
                        href={item.href}
                        style={
                          isActive
                            ? {
                                backgroundColor: privePalette.accent,
                                color: privePalette.accentForeground,
                                borderColor: privePalette.accent,
                              }
                            : {
                                backgroundColor: privePalette.surface,
                                color: privePalette.ink,
                                borderColor: privePalette.border,
                              }
                        }
                        className="inline-flex items-center gap-2.5 border px-6 py-3.5 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-85"
                      >
                        <span>{cleanLabel(item.cta)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          )}
        </div>
      </section>

      {/* 3-Column House Architecture — ONE-OF-ONE · SMALL BATCH · KNITX CORE */}
      <section
        style={{
          backgroundColor: privePalette.surface,
          borderColor: privePalette.border,
        }}
        className="border-b py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                style={{ color: privePalette.accent }}
                className="font-mono text-[10px] tracking-[0.22em] uppercase"
              >
                HOUSE ARCHITECTURE · PERMANENT STANDARD
              </p>
              <h2 className="mt-3 font-editorial text-3xl leading-[1.0] italic sm:text-5xl">
                Three Pillars of KNITX
              </h2>
            </div>
            <p
              style={{ color: privePalette.muted }}
              className="max-w-md font-sans text-xs leading-relaxed sm:text-sm"
            >
              Every silhouette cut inside our atelier belongs to either KNITX
              Privé collector editions or our standalone everyday KNITX Core
              essentials house.
            </p>
          </div>

          <div
            style={{
              backgroundColor: privePalette.bg,
              borderColor: privePalette.border,
            }}
            className="grid grid-cols-1 border lg:grid-cols-3"
          >
            {/* Tier 01 — ONE-OF-ONE */}
            <div
              style={{ borderColor: privePalette.border }}
              className="flex flex-col justify-between border-b p-8 sm:p-10 lg:border-r lg:border-b-0"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span
                    style={{ color: privePalette.accent }}
                    className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase"
                  >
                    TIER 01 · ARCHIVE SINGULAR
                  </span>
                  <span
                    style={{
                      backgroundColor: privePalette.accent,
                      color: privePalette.accentForeground,
                    }}
                    className="px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] uppercase"
                  >
                    01 / 01
                  </span>
                </div>

                <h3 className="mt-5 font-editorial text-3xl italic">
                  One-of-One
                </h3>

                <p
                  style={{
                    color: privePalette.muted,
                    borderColor: privePalette.border,
                  }}
                  className="mt-3 border-b pb-6 font-mono text-[11px] tracking-[0.14em] uppercase"
                >
                  01 UNIT WORLDWIDE · ₹5,000 – ₹10,000+
                </p>

                <p
                  style={{ color: privePalette.muted }}
                  className="mt-6 font-sans text-sm leading-relaxed"
                >
                  Singular collector garments finished by hand with bespoke
                  surface treatments, heavy flat-bed knitwork, or artisanal
                  embroidery. Once claimed, the pattern is retired permanently.
                </p>
              </div>

              <dl
                style={{ borderColor: privePalette.border }}
                className="mt-10 border-t font-mono text-[10px] tracking-[0.16em] uppercase"
              >
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-4 border-b py-3.5"
                >
                  <dt style={{ color: privePalette.muted }}>ALLOCATION</dt>
                  <dd className="font-semibold">01 UNIT WORLDWIDE</dd>
                </div>
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-4 border-b py-3.5"
                >
                  <dt style={{ color: privePalette.muted }}>IDENTIFICATION</dt>
                  <dd className="font-semibold">ENGRAVED ARCHIVE PLATE</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt style={{ color: privePalette.muted }}>REPRODUCTION</dt>
                  <dd
                    style={{ color: privePalette.accent }}
                    className="font-semibold"
                  >
                    NEVER REPRODUCED
                  </dd>
                </div>
              </dl>
            </div>

            {/* Tier 02 — SMALL BATCH */}
            <div
              style={{ borderColor: privePalette.border }}
              className="flex flex-col justify-between border-b p-8 sm:p-10 lg:border-r lg:border-b-0"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span
                    style={{ color: privePalette.muted }}
                    className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase"
                  >
                    TIER 02 · MICRO-BATCH SERIES
                  </span>
                  <span
                    style={{
                      backgroundColor: privePalette.surface,
                      borderColor: privePalette.border,
                    }}
                    className="border px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] uppercase"
                  >
                    CURATED LIMITED RUNS
                  </span>
                </div>

                <h3 className="mt-5 font-editorial text-3xl italic">
                  Small Batch
                </h3>

                <p
                  style={{
                    color: privePalette.muted,
                    borderColor: privePalette.border,
                  }}
                  className="mt-3 border-b pb-6 font-mono text-[11px] tracking-[0.14em] uppercase"
                >
                  CURATED LIMITED RUNS · ₹2,500 – ₹4,000
                </p>

                <p
                  style={{ color: privePalette.muted }}
                  className="mt-6 font-sans text-sm leading-relaxed"
                >
                  Architectural silhouettes cut from 310–480 GSM Indian textiles
                  with raised multi-pass puff prints and chain-stitch detailing.
                  Strictly limited batch quantities decided per drop, produced
                  only after reservation with zero excess stock.
                </p>
              </div>

              <dl
                style={{ borderColor: privePalette.border }}
                className="mt-10 border-t font-mono text-[10px] tracking-[0.16em] uppercase"
              >
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-4 border-b py-3.5"
                >
                  <dt style={{ color: privePalette.muted }}>ALLOCATION</dt>
                  <dd className="font-semibold">LIMITED PER DROP</dd>
                </div>
                <div
                  style={{ borderColor: privePalette.border }}
                  className="flex items-baseline justify-between gap-4 border-b py-3.5"
                >
                  <dt style={{ color: privePalette.muted }}>FABRIC SPEC</dt>
                  <dd className="font-semibold">310 – 480 GSM COTTON</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt style={{ color: privePalette.muted }}>RESTOCK POLICY</dt>
                  <dd className="font-semibold">ZERO RESTOCKS</dd>
                </div>
              </dl>
            </div>

            {/* Tier 03 — KNITX CORE */}
            <div
              style={{ backgroundColor: privePalette.surface }}
              className="flex flex-col justify-between p-8 sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase">
                    TIER 03 · ESSENTIAL WARDROBE
                  </span>
                  <span
                    style={{
                      backgroundColor: privePalette.bg,
                      borderColor: privePalette.border,
                    }}
                    className="border px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] uppercase"
                  >
                    LIVE STANDALONE
                  </span>
                </div>

                <h3 className="mt-5 font-editorial text-3xl italic">
                  KNITX Core
                </h3>

                <p
                  style={{
                    color: privePalette.muted,
                    borderColor: privePalette.border,
                  }}
                  className="mt-3 border-b pb-6 font-mono text-[11px] tracking-[0.14em] uppercase"
                >
                  CURATED COLORWAYS · {config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM"}
                </p>

                <p
                  style={{ color: privePalette.muted }}
                  className="mt-6 font-sans text-sm leading-relaxed"
                >
                  Heavyweight hoodies, sweatshirts, and joggers in curated
                  mineral tones with subtle signature KNITX branding, open
                  independently of Privé drop schedules.
                </p>
              </div>

              <div>
                <dl
                  style={{ borderColor: privePalette.border }}
                  className="mt-10 border-t font-mono text-[10px] tracking-[0.16em] uppercase"
                >
                  <div
                    style={{ borderColor: privePalette.border }}
                    className="flex items-baseline justify-between gap-4 border-b py-3.5"
                  >
                    <dt style={{ color: privePalette.muted }}>ACCESS WINDOW</dt>
                    <dd className="font-semibold">COMMUNITY PRIORITY</dd>
                  </div>
                  <div
                    style={{ borderColor: privePalette.border }}
                    className="flex items-baseline justify-between gap-4 border-b py-3.5"
                  >
                    <dt style={{ color: privePalette.muted }}>PALETTE</dt>
                    <dd className="font-semibold">MINERAL GARMENT DYE</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3.5">
                    <dt style={{ color: privePalette.muted }}>BRANDING</dt>
                    <dd className="font-semibold">SUBTLE SIGNATURE KNITX</dd>
                  </div>
                </dl>

                <Link
                  href="/core"
                  style={{
                    backgroundColor: privePalette.ink,
                    color: privePalette.bg,
                    borderColor: privePalette.ink,
                  }}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 border px-5 py-3.5 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-90"
                >
                  <span>EXPLORE KNITX CORE</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Revealed Contact Sheet */}
      <section style={{ backgroundColor: privePalette.bg }} className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div
            style={{ borderColor: privePalette.border }}
            className="flex flex-col justify-between gap-6 border-b pb-8 sm:flex-row sm:items-end"
          >
            <div>
              <p
                style={{ color: privePalette.accent }}
                className="font-mono text-[10px] tracking-[0.22em] uppercase"
              >
                {editionLabel} · {products.length} CURATED PIECES · PUBLIC CONTACT SHEET
              </p>
              <h2 className="mt-2.5 font-editorial text-3xl leading-[1.02] italic sm:text-5xl">
                Revealed Silhouettes
              </h2>
            </div>

            <Link
              href="/drops"
              style={{
                backgroundColor: privePalette.accent,
                color: privePalette.accentForeground,
                borderColor: privePalette.accent,
              }}
              className="inline-flex items-center gap-2.5 self-start border px-6 py-3.5 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-90 sm:self-auto"
            >
              <span>ENTER CURRENT DROP</span>
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {revealedPieces.map((piece, idx) => {
              const isOneOfOne = piece.tier === "one-of-one";
              const targetHref = canOpenDropProducts
                ? `/product/${piece.slug}`
                : "/drops";

              return (
                <Link
                  key={piece._id}
                  href={targetHref}
                  className="group block"
                >
                  <div
                    style={{
                      backgroundColor: privePalette.surface,
                      borderColor: privePalette.border,
                    }}
                    className="relative aspect-[3/4] w-full overflow-hidden border"
                  >
                    <Image
                      src={getFlagshipCleanImage(piece.imageUrl, idx)}
                      alt={cleanLabel(piece.title)}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 24vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    {!canOpenDropProducts ? (
                      <span
                        style={{
                          backgroundColor: privePalette.bg,
                          color: privePalette.ink,
                          borderColor: privePalette.border,
                        }}
                        className="absolute top-3 left-3 inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase backdrop-blur-xs"
                      >
                        <Lock className="h-2.5 w-2.5" />
                        <span>PREVIEW · ACCESS REQUIRED</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="pt-4">
                    <div
                      style={{ borderColor: privePalette.border }}
                      className="flex items-center justify-between gap-2 border-b pb-2.5 font-mono text-[10px] tracking-[0.16em] uppercase"
                    >
                      <span style={{ color: privePalette.muted }}>
                        {piece.serialCode}
                      </span>
                      <span
                        style={{
                          color: isOneOfOne
                            ? privePalette.accent
                            : privePalette.ink,
                        }}
                        className="font-semibold"
                      >
                        {isOneOfOne
                          ? "1 OF 1"
                          : `ED. OF ${String(piece.totalUnits).padStart(2, "0")}`}
                      </span>
                    </div>

                    <h3 className="mt-3 font-editorial text-lg leading-snug italic transition-colors group-hover:text-[var(--flagship-accent)]">
                      {cleanLabel(piece.title)}
                    </h3>

                    <div
                      style={{ color: privePalette.muted }}
                      className="mt-2 flex items-center justify-between gap-2 font-mono text-[11px]"
                    >
                      <span>{piece.gsmWeight}</span>
                      <span
                        style={{ color: privePalette.ink }}
                        className="font-semibold"
                      >
                        {formatInr(piece.priceInr)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
