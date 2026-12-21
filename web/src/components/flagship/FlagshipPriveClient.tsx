"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lock, Play, Sparkles, Unlock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { EmbeddedTrailerModal } from "@/components/ComingSoonGateView";
import { isFutureLaunchDate } from "@/lib/core-catalog";
import {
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

  // Private Community Application / Glimpse Notice State
  const [registryName, setRegistryName] = useState("");
  const [registryEmail, setRegistryEmail] = useState("");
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
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          ...(registryName.trim() ? { name: registryName.trim() } : {}),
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

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.ink }}
      className="min-h-screen overflow-x-clip"
    >
      {/* ACT 1 — 100svh PRIVÉ SALON HERO */}
      <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#070709]">
        <img
          src={heroBg}
          alt={priveConfig?.name || "KNITX PRIVÉ"}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.55) 0%, rgba(7,7,9,0.28) 40%, rgba(7,7,9,0.94) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pt-24 pb-12 sm:px-8 sm:pb-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div
                style={{ color: palette.accent }}
                className="inline-flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.26em]"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: palette.accent }}
                  className="h-1.5 w-1.5 shrink-0"
                />
                <span>
                  {priveConfig?.eyebrow ||
                    "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON"}
                </span>
              </div>

              <h1 className="mt-4 font-editorial text-5xl leading-[0.9] font-normal italic tracking-[-0.02em] sm:text-7xl lg:text-8xl">
                {priveConfig?.name || "KNITX PRIVÉ"}
              </h1>

              <p
                style={{ color: palette.muted }}
                className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
              >
                {priveConfig?.tagline ||
                  "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases."}
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={scrollToCollection}
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentForeground,
                  }}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
                >
                  <span>ENTER EXCLUSIVE DROPS</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {priveConfig?.trailerEnabled !== false ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setTrailerOpen(true)}
                    style={{
                      borderColor: palette.accent,
                      color: palette.ink,
                    }}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 border bg-black/45 px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur-sm transition-colors hover:bg-white hover:text-[#070709]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>WATCH PRIVÉ FILM</span>
                  </button>
                ) : null}

                {coreEnabled ? (
                  <Link
                    href="/core"
                    style={{
                      borderColor: palette.border,
                      color: palette.muted,
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center border bg-black/40 px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm transition-colors hover:border-white hover:text-white"
                  >
                    ← SWITCH TO KNITX CORE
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
      </section>

      {/* PRIVÉ WORLDS — 4-Column Luxury House Routing Strip */}
      <section
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
        }}
        className="border-t py-10 sm:py-12"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span
              style={{ color: palette.accent }}
              className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
            >
              PRIVÉ WORLDS
            </span>
            <span
              style={{ color: palette.muted }}
              className="font-mono text-[10px] uppercase tracking-[0.16em]"
            >
              CURATED EDITIONS · ARCHIVE · BALLOT · RESIDENCY
            </span>
          </div>

          <div
            style={{ borderColor: palette.border }}
            className="grid grid-cols-1 divide-y border sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0"
          >
            {(
              [
                {
                  num: "01",
                  title: "EXCLUSIVE DROPS",
                  desc: "1-of-1 outerwear & numbered micro-batches",
                  href: "/drops",
                },
                {
                  num: "02",
                  title: "EDITIONS ARCHIVE",
                  desc: "Permanent sequential release ledger",
                  href: "/archive",
                },
                {
                  num: "03",
                  title: "COMMUNITY BALLOT",
                  desc: "Collector curation for upcoming drops",
                  href: "/vote",
                },
                {
                  num: "04",
                  title: "CREATOR RESIDENCY",
                  desc: "Independent garment concept submissions",
                  href: "/submit",
                },
              ] as const
            ).map((world) => (
              <Link
                key={world.num}
                href={world.href}
                style={{ borderColor: palette.border }}
                className="group flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-black/35 sm:p-6"
              >
                <div>
                  <span
                    style={{ color: palette.accent }}
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                  >
                    {world.num}
                  </span>
                  <h2 className="mt-1.5 font-editorial text-2xl italic group-hover:underline">
                    {world.title}
                  </h2>
                  <p
                    style={{ color: palette.muted }}
                    className="mt-1.5 text-xs leading-relaxed"
                  >
                    {world.desc}
                  </p>
                </div>
                <span
                  style={{ color: palette.ink }}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                >
                  <span>ENTER</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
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

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `ALL (${products.length})` },
                  { id: "one-of-one", label: "1-OF-1 ARCHIVE" },
                  { id: "small-batch", label: "SMALL BATCH" },
                ] as const
              ).map((tab) => {
                const active = tierFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setTierFilter(tab.id)}
                    style={
                      active
                        ? {
                            backgroundColor: palette.accent,
                            color: palette.accentForeground,
                            borderColor: palette.accent,
                          }
                        : {
                            backgroundColor: palette.surface,
                            color: palette.muted,
                            borderColor: palette.border,
                          }
                    }
                    className="h-9 cursor-pointer border px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  >
                    {tab.label}
                  </button>
                );
              })}

              <Link
                href="/drops"
                style={{
                  borderColor: palette.border,
                  color: palette.ink,
                }}
                className="inline-flex h-9 items-center gap-1.5 border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] hover:opacity-80"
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

          {/* Private Community Application & Waitlist Capture */}
          <div
            id="prive-waitlist"
            style={{ backgroundColor: palette.bg, borderColor: palette.border }}
            className="grid grid-cols-1 items-center gap-6 border p-6 sm:p-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <span
                style={{ color: palette.accent }}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
              >
                APPLY FOR KNITX PRIVÉ COMMUNITY
              </span>
              <h3 className="mt-2 font-editorial text-2xl italic sm:text-4xl">
                Join the KNITX Privé Community
              </h3>
              <p
                style={{ color: palette.muted }}
                className="mt-2 max-w-lg text-sm leading-relaxed"
              >
                Submit your email and optional Instagram handle to apply for upcoming handmade releases, community ballots, and preview notices.
              </p>
            </div>

            <form
              onSubmit={handleRegistrySubmit}
              className="space-y-2.5 lg:col-span-6"
              noValidate
            >
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={registryName}
                  onChange={(e) => setRegistryName(e.target.value)}
                  placeholder="Name or @instagram (optional)"
                  aria-label="Name or Instagram handle for Privé community application"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.ink,
                  }}
                  className="min-h-[46px] border px-3.5 text-sm focus:outline-none sm:w-52"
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
                  className="min-h-[46px] flex-1 border px-4 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  suppressHydrationWarning
                  disabled={registryBusy}
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentForeground,
                  }}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <span>{registryBusy ? "SAVING..." : "APPLY TO PRIVÉ"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {registrySuccess || registryError ? (
                <p
                  aria-live="polite"
                  style={{ color: registryError ? "#F87171" : palette.accent }}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  )}
                >
                  {registrySuccess ? <Check className="h-3.5 w-3.5" /> : null}
                  <span>{registryError || registrySuccess}</span>
                </p>
              ) : null}
            </form>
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
