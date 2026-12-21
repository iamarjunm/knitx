"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import type { ProductCardDesign, ThemePalette } from "@/lib/core-catalog";
import {
  FLAGSHIP_MEDIA,
  cleanFlagshipText,
  getFlagshipProductImage,
} from "@/lib/flagship-media";
import type { Product } from "@/lib/types";
import { cn, formatInr } from "@/lib/utils";

export interface DropProductCardProps {
  product: Product;
  index: number;
  design?: ProductCardDesign;
  showClear: boolean;
  onLockedClick?: () => void;
  resolvedPalette: ThemePalette;
  accentColor: string;
  hoverBarLabel?: string;
  surfaceTone?: "light" | "prive";
}

export default function DropProductCard({
  product,
  index,
  design = "gallery_frameless",
  showClear,
  onLockedClick,
  resolvedPalette,
  accentColor,
  hoverBarLabel = "VIEW PIECE · SELECT SIZE",
  surfaceTone = "light",
}: DropProductCardProps) {
  const isPriveTone = surfaceTone === "prive";
  const imgSrc = showClear
    ? getFlagshipProductImage(product, index, true)
    : index % 2 === 0
      ? FLAGSHIP_MEDIA.dropsShadowRunway
      : FLAGSHIP_MEDIA.mysterySilhouette;

  const title = showClear
    ? cleanFlagshipText(product.title)
    : "VEILED SILHOUETTE";
  const isOneOfOne = product.tier === "one-of-one";
  const tierLabel = isOneOfOne
    ? product.remainingUnits > 0
      ? "1 OF 1"
      : "CLAIMED"
    : `${product.remainingUnits}/${product.totalUnits} LEFT`;
  const priceText = showClear ? formatInr(product.priceInr) : "SEALED";
  const gsmText = product.gsmWeight || "HEAVYWEIGHT";

  const renderWrapper = (content: React.ReactNode, extraClass?: string) => {
    if (showClear) {
      return (
        <Link
          href={`/product/${product.slug}`}
          className={cn("block text-left focus:outline-none", extraClass)}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        suppressHydrationWarning
        onClick={onLockedClick}
        className={cn(
          "block w-full cursor-pointer text-left focus:outline-none",
          extraClass
        )}
      >
        {content}
      </button>
    );
  };

  /* ----------------------------------------------------------------------- */
  /* 2. EDITORIAL POSTER                                                     */
  /* ----------------------------------------------------------------------- */
  if (design === "editorial_poster") {
    return (
      <article className="group flex flex-col">
        {renderWrapper(
          <div
            style={isPriveTone ? { borderColor: resolvedPalette.border } : undefined}
            className={cn(
              "relative aspect-[3/4] w-full overflow-hidden bg-[#0A0A0A]",
              isPriveTone ? "border" : ""
            )}
          >
            <img
              src={imgSrc}
              alt={title}
              className={cn(
                "h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]",
                showClear ? "" : "opacity-90"
              )}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/25"
            />

            {/* Top Serial & Tier Pill */}
            <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 sm:top-3.5 sm:right-3.5 sm:left-3.5">
              <span className="bg-black/75 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-xs">
                {product.serialCode}
              </span>
              {!showClear ? (
                <span className="inline-flex items-center gap-1 bg-black/85 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
                  <Lock className="h-2.5 w-2.5" />
                  <span>VEILED</span>
                </span>
              ) : isOneOfOne ? (
                <span
                  style={{
                    backgroundColor: accentColor,
                    color: resolvedPalette.accentForeground,
                  }}
                  className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em]"
                >
                  1 OF 1
                </span>
              ) : null}
            </div>

            {/* Bottom Overlaid Bold Title + GSM + Price */}
            <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
              <h3 className="line-clamp-2 font-syne text-xs font-extrabold uppercase leading-tight tracking-[-0.01em] sm:text-sm">
                {title}
              </h3>
              <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/20 pt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/80 sm:text-[10px]">
                <span className="truncate">
                  {showClear ? gsmText : "CLASSIFIED SPEC"}
                </span>
                <span className="shrink-0 font-bold text-white tabular-nums">
                  {priceText}
                </span>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  /* ----------------------------------------------------------------------- */
  /* 3. SWISS ATELIER SPEC                                                   */
  /* ----------------------------------------------------------------------- */
  if (design === "atelier_spec") {
    return (
      <article
        style={{
          borderColor: resolvedPalette.border,
          backgroundColor: isPriveTone ? resolvedPalette.surface : "transparent",
        }}
        className="group flex flex-col border p-2.5 sm:p-3"
      >
        {renderWrapper(
          <>
            <div
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.muted,
              }}
              className="flex items-center justify-between gap-2 border-b pb-2 font-mono text-[9px] uppercase tracking-[0.14em] sm:text-[10px]"
            >
              <span className="truncate font-semibold">{product.serialCode}</span>
              <span className="shrink-0">
                {showClear ? gsmText : "CLASSIFIED"}
              </span>
            </div>

            <div
              style={{
                backgroundColor: showClear
                  ? resolvedPalette.surface
                  : "#0A0A0A",
              }}
              className="relative mt-2.5 aspect-[3/4] w-full overflow-hidden"
            >
              <img
                src={imgSrc}
                alt={title}
                className={cn(
                  "h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]",
                  showClear ? "" : "opacity-90"
                )}
              />
              {!showClear ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25"
                />
              ) : null}
              {!showClear ? (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-black/85 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                  <Lock className="h-2.5 w-2.5" />
                  <span>VEILED</span>
                </span>
              ) : null}
            </div>

            <div
              style={{ borderColor: resolvedPalette.border }}
              className="mt-2.5 space-y-1 border-t pt-2.5"
            >
              <h3
                style={{ color: resolvedPalette.ink }}
                className="truncate font-sans text-[11px] font-semibold uppercase tracking-[0.03em] sm:text-xs"
              >
                {title}
              </h3>
              <div
                style={{ color: resolvedPalette.muted }}
                className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase sm:text-[11px]"
              >
                <span
                  style={{ color: resolvedPalette.ink }}
                  className="font-semibold tabular-nums"
                >
                  {priceText}
                </span>
                <span
                  style={isOneOfOne ? { color: accentColor } : undefined}
                  className="shrink-0 font-semibold"
                >
                  {showClear ? tierLabel : "LOCKED"}
                </span>
              </div>
            </div>
          </>
        )}
      </article>
    );
  }

  /* ----------------------------------------------------------------------- */
  /* 4. NOIR SPLIT MONOLITH                                                  */
  /* ----------------------------------------------------------------------- */
  if (design === "split_monolith") {
    return (
      <article className="group flex flex-col">
        {renderWrapper(
          <div
            style={{
              backgroundColor: isPriveTone ? resolvedPalette.surface : "#0A0A0A",
              borderColor: resolvedPalette.border,
            }}
            className={cn("overflow-hidden", isPriveTone ? "border" : "")}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0A0A0A]">
              <img
                src={imgSrc}
                alt={title}
                className={cn(
                  "h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]",
                  showClear ? "" : "opacity-90"
                )}
              />
              {!showClear ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25"
                />
              ) : null}
              {!showClear ? (
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-black/85 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                  <Lock className="h-2.5 w-2.5" />
                  <span>VEILED</span>
                </span>
              ) : null}
            </div>

            <div
              style={{
                backgroundColor: isPriveTone ? resolvedPalette.surface : "#0A0A0A",
                borderColor: resolvedPalette.border,
                color: isPriveTone ? resolvedPalette.ink : "#FFFFFF",
              }}
              className={cn("p-3 sm:p-3.5", isPriveTone ? "border-t" : "")}
            >
              <div
                style={isPriveTone ? { color: resolvedPalette.muted } : undefined}
                className={cn(
                  "flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em]",
                  isPriveTone ? "" : "text-white/60"
                )}
              >
                <span className="truncate">{product.serialCode}</span>
                {isOneOfOne ? (
                  <span
                    style={{ color: isPriveTone ? accentColor : "#FFFFFF" }}
                    className="inline-flex shrink-0 items-center gap-1 font-bold"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: accentColor }}
                      className="h-1.5 w-1.5 rounded-full"
                    />
                    <span>1 OF 1</span>
                  </span>
                ) : (
                  <span className="shrink-0">
                    {showClear ? tierLabel : "LOCKED"}
                  </span>
                )}
              </div>
              <h3
                style={{ color: isPriveTone ? resolvedPalette.ink : "#FFFFFF" }}
                className="mt-1 truncate font-sans text-[11px] font-semibold uppercase tracking-[0.04em] sm:text-xs"
              >
                {title}
              </h3>
              <div
                style={{ color: isPriveTone ? resolvedPalette.ink : "#FFFFFF" }}
                className="mt-1.5 flex items-center justify-between font-mono text-[10px] sm:text-[11px]"
              >
                <span className="font-bold tabular-nums">{priceText}</span>
                <span
                  style={isPriveTone ? { color: accentColor } : undefined}
                  className={cn(
                    "text-[9px] uppercase tracking-[0.14em]",
                    isPriveTone ? "" : "text-white/60"
                  )}
                >
                  {showClear ? "EXPLORE →" : "WAITLIST"}
                </span>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  /* ----------------------------------------------------------------------- */
  /* 5. MUSEUM FLOATING PLINTH (floating_lookbook)                           */
  /* ----------------------------------------------------------------------- */
  if (design === "floating_lookbook") {
    return (
      <article className="group flex flex-col">
        {renderWrapper(
          <>
            <div
              style={{
                backgroundColor: showClear
                  ? resolvedPalette.surface
                  : "#0A0A0A",
                borderColor: isPriveTone ? resolvedPalette.border : undefined,
              }}
              className={cn(
                "relative aspect-[3/4] w-full overflow-hidden",
                isPriveTone ? "border" : ""
              )}
            >
              <img
                src={imgSrc}
                alt={title}
                className={cn(
                  "h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                  showClear ? "" : "opacity-90"
                )}
              />
              {!showClear ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25"
                  />
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-black/85 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                    <Lock className="h-2.5 w-2.5" />
                    <span>VEILED</span>
                  </span>
                </>
              ) : null}
            </div>

            <div className="mt-4 flex flex-col items-center px-2 pb-2 text-center">
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[9px] uppercase tracking-[0.18em]"
              >
                {product.serialCode}
              </span>
              <h3
                style={{ color: resolvedPalette.ink }}
                className="mt-1 line-clamp-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] sm:text-xs"
              >
                {title}
              </h3>
              <span
                aria-hidden="true"
                style={{ backgroundColor: resolvedPalette.border }}
                className="my-2 h-[1px] w-6"
              />
              <span
                style={{ color: resolvedPalette.ink }}
                className="font-mono text-[10px] font-medium tabular-nums sm:text-[11px]"
              >
                {priceText}
              </span>
            </div>
          </>
        )}
      </article>
    );
  }

  /* ----------------------------------------------------------------------- */
  /* 1. V12 SSENSE FRAMELESS GALLERY (gallery_frameless — DEFAULT)           */
  /* ----------------------------------------------------------------------- */
  return (
    <article className="group flex flex-col">
      {renderWrapper(
        <>
          <div
            style={{
              backgroundColor: showClear
                ? resolvedPalette.surface
                : "#0A0A0A",
              borderColor: isPriveTone ? resolvedPalette.border : undefined,
            }}
            className={cn(
              "relative aspect-[3/4] w-full overflow-hidden",
              isPriveTone ? "border" : ""
            )}
          >
            <img
              src={imgSrc}
              alt={title}
              className={cn(
                "h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]",
                showClear ? "" : "opacity-90"
              )}
            />

            {!showClear ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"
              />
            ) : null}

            <div className="absolute top-2 left-2 flex flex-wrap gap-1 sm:top-3 sm:left-3 sm:gap-1.5">
              {!showClear ? (
                <span className="inline-flex items-center gap-1 bg-black/85 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-white sm:px-2 sm:tracking-[0.16em]">
                  <Lock className="h-2.5 w-2.5" />
                  <span>VEILED · {product.serialCode}</span>
                </span>
              ) : (
                <>
                  {isOneOfOne ? (
                    <span
                      style={{
                        backgroundColor: accentColor,
                        color: resolvedPalette.accentForeground,
                      }}
                      className="px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] sm:px-2 sm:tracking-[0.16em]"
                    >
                      1 OF 1
                    </span>
                  ) : null}
                  {product.isMystery ? (
                    <span
                      style={
                        isPriveTone
                          ? {
                              backgroundColor: resolvedPalette.surface,
                              color: resolvedPalette.ink,
                              borderColor: resolvedPalette.border,
                            }
                          : undefined
                      }
                      className={cn(
                        "px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] sm:px-2 sm:tracking-[0.16em]",
                        isPriveTone ? "border" : "bg-black text-white"
                      )}
                    >
                      UNVEILED
                    </span>
                  ) : null}
                </>
              )}
            </div>

            {showClear ? (
              <div
                style={
                  isPriveTone
                    ? {
                        backgroundColor: accentColor,
                        color: resolvedPalette.accentForeground,
                      }
                    : undefined
                }
                className={cn(
                  "absolute inset-x-0 bottom-0 hidden translate-y-full px-3 py-2.5 text-center font-sans text-[10px] font-bold uppercase tracking-[0.18em] transition-transform duration-200 group-hover:translate-y-0 sm:block",
                  isPriveTone ? "" : "bg-black/90 text-white"
                )}
              >
                {hoverBarLabel}
              </div>
            ) : null}
          </div>

          <div className="mt-2.5 space-y-1 sm:mt-3">
            <h3
              style={{ color: resolvedPalette.ink }}
              className="truncate font-sans text-[11px] font-semibold uppercase tracking-[0.03em] sm:text-xs sm:tracking-[0.04em]"
            >
              {title}
            </h3>
            <div
              style={{ color: resolvedPalette.muted }}
              className="flex items-center justify-between gap-1.5 font-mono text-[10px] sm:gap-2 sm:text-[11px]"
            >
              <span
                style={{ color: resolvedPalette.ink }}
                className="shrink-0 font-medium tabular-nums"
              >
                {priceText}
              </span>
              {showClear ? (
                <span
                  style={isOneOfOne ? { color: accentColor } : undefined}
                  className={cn(
                    "shrink-0 whitespace-nowrap",
                    isOneOfOne ? "font-semibold" : ""
                  )}
                >
                  {tierLabel}
                </span>
              ) : (
                <span className="shrink-0 whitespace-nowrap uppercase">
                  LOCKED
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </article>
  );
}

