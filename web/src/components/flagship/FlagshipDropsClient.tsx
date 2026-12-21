"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Unlock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useVault } from "@/context/VaultContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import DropProductCard from "@/components/flagship/DropProductCard";
import {
  cleanFlagshipText,
  formatDropEditionLabel,
  getFlagshipProductImage,
} from "@/lib/flagship-media";
import type { DropCampaign, Product } from "@/lib/types";
import { cn, formatInr } from "@/lib/utils";

type CatalogFilter = "all" | "one-of-one" | "small-batch" | "unveiled";

export default function FlagshipDropsClient({
  drop,
  products,
}: {
  drop: DropCampaign;
  products: Product[];
}) {
  const { user, setAuthModalOpen } = useAuth();
  const { config, resolvedPalette } = useStorefrontConfig();
  const {
    isVaultUnlocked,
    waitlistPass,
    unlockVaultDemo,
    lockVaultPreview,
  } = useVault();

  const [mounted, setMounted] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const priveConfig = config.subBrands?.prive;
  const priveEnabled = priveConfig?.enabled !== false;
  const coreEnabled =
    config.subBrands?.core?.enabled !== false && config.coreEnabled !== false;
  const privePalette = useMemo(
    () => ({
      bg: priveEnabled ? priveConfig?.palette?.bg || "#070709" : resolvedPalette.bg,
      surface: priveEnabled
        ? priveConfig?.palette?.surface || "#111114"
        : resolvedPalette.surface,
      ink: priveEnabled ? priveConfig?.palette?.ink || "#F5F0E8" : resolvedPalette.ink,
      muted: priveEnabled
        ? priveConfig?.palette?.muted || "#9D9589"
        : resolvedPalette.muted,
      accent: priveEnabled
        ? priveConfig?.palette?.accent || "#C9A96E"
        : resolvedPalette.accent || config.accentColor || "#E11D2E",
      accentForeground: priveEnabled
        ? priveConfig?.palette?.accentForeground || "#070709"
        : resolvedPalette.accentForeground,
      border: priveEnabled
        ? priveConfig?.palette?.border || "#262320"
        : resolvedPalette.border,
    }),
    [priveEnabled, priveConfig?.palette, resolvedPalette, config.accentColor]
  );

  const showUnlocked = mounted && isVaultUnlocked;
  const isDropLive =
    (mounted && config.dropPhase === "live") ||
    drop.phase === "live" ||
    priveConfig?.status === "live";
  const canOpenDropProducts = showUnlocked || isDropLive;
  const showUser = mounted ? user : null;
  const showPass = mounted ? waitlistPass : null;
  const accentColor = privePalette.accent;
  const cardDesign = config.siteAccess?.productCardDesign || "gallery_frameless";
  const gridColsClass =
    config.gridColumns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  const showAnnouncement =
    mounted &&
    config.announcementEnabled &&
    config.announcementText.trim().length > 0;

  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || drop.dropNumber
  );
  const cleanTitle = cleanFlagshipText(config.activeDropTitle || drop.title);

  const revealedPreview = useMemo(
    () =>
      products
        .map((product, index) => ({ product, index }))
        .filter(({ product }) => !product.isMystery),
    [products]
  );

  const revealedCount = revealedPreview.length;
  const veiledCount = Math.max(0, products.length - revealedCount);
  const previewThumbs = revealedPreview.slice(0, 5);
  const useMobileSwipeStrip = previewThumbs.length >= 4;
  const previewGridCols =
    previewThumbs.length <= 2
      ? "grid grid-cols-2 max-w-sm"
      : previewThumbs.length === 3
        ? "grid grid-cols-3 max-w-lg"
        : previewThumbs.length === 4
          ? "no-scrollbar -mx-4 flex flex-nowrap overflow-x-auto px-4 snap-x snap-mandatory sm:mx-auto sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 max-w-xl"
          : "no-scrollbar -mx-4 flex flex-nowrap overflow-x-auto px-4 snap-x snap-mandatory sm:mx-auto sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 max-w-2xl";

  const counts = useMemo(() => {
    const oneOfOne = products.filter((p) => p.tier === "one-of-one").length;
    const smallBatch = products.filter((p) => p.tier === "small-batch").length;
    const unveiled = products.filter((p) => p.isMystery).length;
    return {
      all: products.length,
      oneOfOne,
      smallBatch,
      unveiled,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => {
        if (activeFilter === "one-of-one") return product.tier === "one-of-one";
        if (activeFilter === "small-batch") return product.tier === "small-batch";
        if (activeFilter === "unveiled") return product.isMystery;
        return true;
      });
  }, [products, activeFilter]);

  // =========================================================================
  // LOCKED STATE: ULTRA-CLEAN ACCOUNT-BASED PRIVATE DROP ACCESS GATE
  // =========================================================================
  if (!canOpenDropProducts) {
    const memberEmail = showUser?.email || showPass?.email || "";
    const isQueuedOrSignedIn = Boolean(showUser || showPass);

    return (
      <section
        style={{
          backgroundColor: privePalette.bg,
          color: privePalette.ink,
        }}
        className="flex min-h-[calc(100svh-3.75rem)] flex-col justify-center px-4 py-10 sm:px-8 sm:py-14"
      >
        <div className="mx-auto w-full max-w-3xl text-center">
          <div
            style={{ color: privePalette.accent }}
            className="inline-flex items-center justify-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.22em]"
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: accentColor }}
              className="h-2 w-2 shrink-0"
            />
            <span>
              {priveConfig?.name || "KNITX PRIVÉ"} · {editionLabel} · PRIVATE ACCESS
            </span>
          </div>

          <h1 className="mt-4 font-editorial text-4xl leading-[0.94] italic tracking-[-0.01em] break-words sm:text-6xl lg:text-7xl">
            {editionLabel} — Private Salon
          </h1>

          <p
            style={{ color: privePalette.muted }}
            className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed sm:mt-4"
          >
            Publicly released designs are previewed below. Full product pages
            and veiled silhouettes unlock automatically once your account
            receives drop access or the drop goes live.
          </p>

          <p
            style={{ color: privePalette.muted }}
            className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em]"
          >
            {products.length} PIECES · {revealedCount} PREVIEWED · {veiledCount}{" "}
            VEILED
          </p>

          {/* Publicly Previewed Design Cards (Visual Preview Only — Product Pages Locked) */}
          {previewThumbs.length > 0 ? (
            <div
              className={cn(
                "mx-auto my-7 gap-2.5 sm:my-9 sm:gap-3",
                previewGridCols
              )}
            >
              {previewThumbs.map(({ product, index }) => (
                <div
                  key={product._id}
                  className={cn(
                    "space-y-1.5 text-left",
                    useMobileSwipeStrip
                      ? "w-[36%] min-w-[116px] shrink-0 snap-start sm:w-auto sm:min-w-0"
                      : ""
                  )}
                >
                  <div
                    style={{ backgroundColor: privePalette.surface, borderColor: privePalette.border }}
                    className="relative aspect-[3/4] w-full overflow-hidden border"
                  >
                    <img
                      src={getFlagshipProductImage(product, index, false)}
                      alt={cleanFlagshipText(product.title)}
                      className="h-full w-full object-cover object-center"
                    />
                    <span
                      style={{
                        backgroundColor: privePalette.bg,
                        color: privePalette.ink,
                        borderColor: privePalette.border,
                      }}
                      className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em]"
                    >
                      <Lock className="h-2 w-2" />
                      <span>PREVIEW</span>
                    </span>
                  </div>
                  <p className="truncate font-sans text-[10px] font-semibold uppercase tracking-[0.04em]">
                    {cleanFlagshipText(product.title)}
                  </p>
                  <div
                    style={{ color: privePalette.muted }}
                    className="flex items-center justify-between gap-1 font-mono text-[9px] uppercase tracking-[0.1em]"
                  >
                    <span>{product.serialCode}</span>
                    <span
                      style={{ color: privePalette.accent }}
                      className="font-medium tabular-nums"
                    >
                      {formatInr(product.priceInr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* Account-Based Private Access Gate */}
          {!isQueuedOrSignedIn ? (
            <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                suppressHydrationWarning
                type="button"
                onClick={() => setAuthModalOpen(true)}
                style={{
                  backgroundColor: privePalette.accent,
                  color: privePalette.accentForeground,
                }}
                className="min-h-[48px] flex-1 cursor-pointer px-6 py-3.5 font-sans text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 sm:h-13 sm:px-7 sm:tracking-[0.2em]"
              >
                SIGN IN TO CHECK ACCESS
              </button>
              <Link
                href="/#waitlist"
                style={{
                  borderColor: privePalette.border,
                  backgroundColor: privePalette.surface,
                  color: privePalette.ink,
                }}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border px-6 py-3.5 font-sans text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 sm:h-13 sm:px-7 sm:tracking-[0.2em]"
              >
                <span>JOIN THE WAITLIST</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div
              style={{
                borderColor: privePalette.border,
                backgroundColor: privePalette.surface,
              }}
              className="mx-auto max-w-lg border p-5 text-left sm:p-6"
            >
              <div
                style={{ borderColor: privePalette.border }}
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
              >
                <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: accentColor }}
                    className="h-2 w-2 shrink-0"
                  />
                  <span>ACCOUNT QUEUED</span>
                </div>
                {showPass ? (
                  <span className="font-mono text-xs font-bold tracking-[0.14em]">
                    #{String(showPass.position).padStart(4, "0")}
                  </span>
                ) : null}
              </div>

              {memberEmail ? (
                <p className="mt-3.5 break-all font-mono text-xs font-semibold">
                  {memberEmail}
                </p>
              ) : null}

              <p
                style={{ color: privePalette.muted }}
                className="mt-2 text-sm leading-relaxed"
              >
                Your account is on the waitlist. As soon as your account is
                granted access, this drop unlocks automatically—no access code
                required.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                {!showUser ? (
                  <button
                    suppressHydrationWarning
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="cursor-pointer font-sans text-[11px] font-bold uppercase tracking-[0.16em] underline underline-offset-4 transition-opacity hover:opacity-70"
                  >
                    SIGN IN TO SYNC ACCOUNT
                  </button>
                ) : !showPass ? (
                  <Link
                    href="/#waitlist"
                    className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] underline underline-offset-4 transition-opacity hover:opacity-70"
                  >
                    <span>JOIN THE WAITLIST</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ) : null}
              </div>
            </div>
          )}

          {/* Subtle Navigation Links */}
          <div
            style={{ color: privePalette.muted }}
            className="mt-6 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em]"
          >
            {coreEnabled ? (
              <Link
                href="/core"
                className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
              >
                <span>← KNITX CORE</span>
              </Link>
            ) : null}

            {coreEnabled ? (
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
            ) : null}

            <Link
              href="/prive"
              className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
            >
              <span>PRIVÉ SALON</span>
              <ArrowRight className="h-3 w-3" />
            </Link>

            <span aria-hidden="true" className="opacity-40">
              ·
            </span>

            <Link
              href="/archive"
              className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
            >
              <span>EDITIONS ARCHIVE</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Whisper-Quiet Founder / Demo Local Preview Trigger */}
          <div
            style={{ borderColor: privePalette.border }}
            className="mt-10 border-t pt-5"
          >
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => unlockVaultDemo()}
              style={{ color: privePalette.muted }}
              className="cursor-pointer font-mono text-[10px] tracking-[0.14em] underline-offset-4 transition-opacity hover:underline hover:opacity-90"
            >
              Preview Unlocked Drop
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // UNLOCKED STATE: KNITX PRIVÉ LUXURY DROP SALON CATALOG
  // =========================================================================
  return (
    <div
      style={{ backgroundColor: privePalette.bg, color: privePalette.ink }}
      className="min-h-screen"
    >
      {/* Crisp Drop Catalog Header */}
      <section
        style={{ borderColor: privePalette.border }}
        className="border-b px-4 py-8 sm:px-8 sm:py-14"
      >
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              style={{ color: privePalette.accent }}
              className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em]"
            >
              <Unlock style={{ color: accentColor }} className="h-3 w-3 shrink-0" />
              <span>
                {priveConfig?.name || "KNITX PRIVÉ"} · EXCLUSIVE DROPS ·{" "}
                {editionLabel} ·{" "}
                {isDropLive && !showUnlocked
                  ? "DROP RELEASE LIVE"
                  : "PRIVATE ACCESS ACTIVE"}
              </span>
            </div>
            <h1 className="mt-2 font-editorial text-4xl leading-[0.94] italic sm:text-6xl">
              {cleanTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              href="/prive"
              style={{
                borderColor: privePalette.border,
                color: privePalette.ink,
              }}
              className="inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-80 sm:px-5 sm:py-2.5"
            >
              <span>PRIVÉ SALON</span>
            </Link>
            <Link
              href="/archive"
              style={{
                borderColor: privePalette.border,
                color: privePalette.ink,
              }}
              className="inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-80 sm:px-5 sm:py-2.5"
            >
              <span>ARCHIVE</span>
            </Link>
            {coreEnabled ? (
              <Link
                href="/core"
                style={{
                  borderColor: privePalette.border,
                  color: privePalette.muted,
                }}
                className="inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-90 sm:px-5 sm:py-2.5"
              >
                <span>← KNITX CORE</span>
              </Link>
            ) : null}
            {showUnlocked ? (
              <button
                suppressHydrationWarning
                type="button"
                onClick={() => lockVaultPreview()}
                style={{
                  borderColor: privePalette.accent,
                  backgroundColor: privePalette.accent,
                  color: privePalette.accentForeground,
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-85 sm:px-5 sm:py-2.5"
              >
                <Lock className="h-3 w-3" />
                <span>LOCK ACCESS</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <div
        style={{
          borderColor: privePalette.border,
          backgroundColor: `color-mix(in srgb, ${privePalette.bg} 92%, transparent)`,
        }}
        className={cn(
          "sticky z-30 border-b backdrop-blur-md",
          showAnnouncement ? "top-[92px]" : "top-[60px]"
        )}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 py-3 sm:px-8 sm:py-3.5">
          <div className="no-scrollbar flex w-full flex-nowrap items-center gap-2 overflow-x-auto px-4 sm:w-auto sm:px-0">
            {(
              [
                { id: "all", label: `ALL (${counts.all})` },
                { id: "one-of-one", label: `ONE OF ONE (${counts.oneOfOne})` },
                {
                  id: "small-batch",
                  label: `SMALL BATCH (${counts.smallBatch})`,
                },
                { id: "unveiled", label: `UNVEILED (${counts.unveiled})` },
              ] as const
            ).map((filter) => {
              const active = activeFilter === filter.id;
              return (
                <button
                  suppressHydrationWarning
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  style={
                    active
                      ? {
                          backgroundColor: privePalette.accent,
                          color: privePalette.accentForeground,
                        }
                      : {
                          backgroundColor: privePalette.surface,
                          color: privePalette.muted,
                        }
                  }
                  className="min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap px-3.5 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.16em] transition-colors"
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <span
            style={{ color: privePalette.muted }}
            className="hidden shrink-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] sm:inline"
          >
            {filteredProducts.length} PIECES SHOWN · ZERO RESTOCKS
          </span>
        </div>
      </div>

      {/* Edge-to-Edge Shoppable Grid (3 or 4 columns per Admin Config) */}
      <section className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8 sm:py-14">
        <div
          className={cn(
            "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12",
            gridColsClass
          )}
        >
          {filteredProducts.map(({ product, index }) => (
            <DropProductCard
              key={product._id}
              product={product}
              index={index}
              design={cardDesign}
              showClear={true}
              resolvedPalette={privePalette}
              accentColor={accentColor}
              surfaceTone={priveEnabled ? "prive" : "light"}
              hoverBarLabel="VIEW PRODUCT · SELECT SIZE"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
