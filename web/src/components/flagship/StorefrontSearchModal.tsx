"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  CORE_COLLECTION_GARMENTS,
  type CoreGarment,
} from "@/lib/core-catalog";
import { cn, formatInr } from "@/lib/utils";

interface StorefrontSearchModalProps {
  open: boolean;
  onClose: () => void;
  isPriveChrome: boolean;
}

const QUICK_CATEGORIES = [
  "Hoodie",
  "Sweatshirt",
  "Jogger",
  "Tee",
  "Cap",
  "Sock",
] as const;

const PAGE_DESTINATIONS = [
  { href: "/core", label: "KNITX Core", meta: "Everyday Heavyweight Wardrobe" },
  { href: "/prive", label: "KNITX Privé", meta: "Exclusive Numbered Salon" },
  { href: "/drops", label: "Drops", meta: "Active Limited Releases" },
  { href: "/archive", label: "Archive", meta: "Retired Editions Ledger" },
  { href: "/atelier", label: "Atelier", meta: "Craft, Fabrics & Zero Deadstock" },
  { href: "/vote", label: "Vote", meta: "Community Ballot" },
  { href: "/submit", label: "Submit", meta: "Creator Residency Pitches" },
  { href: "/account", label: "Account", meta: "Orders, Waitlist & Settings" },
] as const;

export default function StorefrontSearchModal({
  open,
  onClose,
  isPriveChrome,
}: StorefrontSearchModalProps) {
  const { config } = useStorefrontConfig();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const garments = useMemo<CoreGarment[]>(() => {
    const custom = config.coreStore?.garments;
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    return CORE_COLLECTION_GARMENTS;
  }, [config.coreStore?.garments]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const matchingGarments = useMemo(() => {
    if (!trimmed) return garments.slice(0, 6);
    return garments
      .filter(
        (g) =>
          g.title.toLowerCase().includes(trimmed) ||
          g.category.toLowerCase().includes(trimmed) ||
          g.serialCode.toLowerCase().includes(trimmed) ||
          g.gsmWeight.toLowerCase().includes(trimmed) ||
          g.swatches.some((s) => s.name.toLowerCase().includes(trimmed))
      )
      .slice(0, 8);
  }, [garments, trimmed]);

  const matchingPages = useMemo(() => {
    if (!trimmed) return PAGE_DESTINATIONS;
    return PAGE_DESTINATIONS.filter(
      (p) =>
        p.label.toLowerCase().includes(trimmed) ||
        p.meta.toLowerCase().includes(trimmed) ||
        p.href.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          id="kx-search-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Search KNITX catalog"
          className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[10svh] sm:p-6 sm:pt-[12svh]"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative z-10 flex max-h-[78svh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl",
              isPriveChrome
                ? "border-[#C9A96E]/35 bg-[#0A0A0D] text-[#F5F0E8]"
                : "border-black/15 bg-[#FFFFFF] text-[#0A0A0A]"
            )}
          >
            {/* Search Input Bar */}
            <div
              className={cn(
                "flex items-center gap-3 border-b px-5 py-4",
                isPriveChrome ? "border-white/12" : "border-black/10"
              )}
            >
              <Search
                className={cn(
                  "h-4 w-4 shrink-0",
                  isPriveChrome ? "text-[#C9A96E]" : "text-[#666666]"
                )}
              />
              <input
                ref={inputRef}
                type="text"
                suppressHydrationWarning
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hoodies, sweatshirts, joggers, colors, or pages..."
                className={cn(
                  "flex-1 bg-transparent text-sm focus:outline-none sm:text-[15px]",
                  isPriveChrome
                    ? "text-[#F5F0E8] placeholder:text-[#9D9589]"
                    : "text-[#0A0A0A] placeholder:text-[#666666]"
                )}
              />
              <kbd
                className={cn(
                  "hidden rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase sm:inline-block",
                  isPriveChrome
                    ? "border-white/15 text-[#9D9589]"
                    : "border-black/15 text-[#666666]"
                )}
              >
                ESC
              </kbd>
              <button
                type="button"
                suppressHydrationWarning
                onClick={onClose}
                aria-label="Close search"
                className={cn(
                  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                  isPriveChrome
                    ? "border-white/15 text-[#C9A96E] hover:border-[#C9A96E]"
                    : "border-black/15 text-[#666666] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Category Pills */}
            <div
              className={cn(
                "flex flex-wrap items-center gap-1.5 border-b px-5 py-3",
                isPriveChrome ? "border-white/10" : "border-black/8"
              )}
            >
              {QUICK_CATEGORIES.map((cat) => {
                const active = trimmed === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setQuery(active ? "" : cat)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors",
                      active
                        ? isPriveChrome
                          ? "border-[#C9A96E] bg-[#C9A96E] text-[#070709]"
                          : "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                        : isPriveChrome
                          ? "border-white/15 text-[#9D9589] hover:border-[#C9A96E] hover:text-[#F5F0E8]"
                          : "border-black/12 text-[#666666] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Results */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* Garments */}
              <div>
                <p
                  className={cn(
                    "mb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em]",
                    isPriveChrome ? "text-[#C9A96E]" : "text-[#666666]"
                  )}
                >
                  KNITX Core Silhouettes ({matchingGarments.length})
                </p>
                {matchingGarments.length === 0 ? (
                  <p
                    className={cn(
                      "py-4 text-xs",
                      isPriveChrome ? "text-[#9D9589]" : "text-[#666666]"
                    )}
                  >
                    No garments match &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {matchingGarments.map((g) => {
                      const def =
                        g.swatches.find((s) => s.id === g.defaultSwatchId) ||
                        g.swatches[0];
                      return (
                        <Link
                          key={g._id}
                          href={`/core/${g._id}?color=${def?.id || ""}`}
                          onClick={onClose}
                          className={cn(
                            "flex items-center gap-3 rounded-xl border p-2.5 transition-colors",
                            isPriveChrome
                              ? "border-white/10 bg-white/[0.03] hover:border-[#C9A96E]/60"
                              : "border-black/8 bg-[#FAFAFB] hover:border-[#0A0A0A]"
                          )}
                        >
                          {def ? (
                            <img
                              src={def.imageUrl}
                              alt={g.title}
                              className="h-14 w-11 shrink-0 rounded-md object-cover"
                            />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-syne text-xs font-extrabold uppercase">
                              {g.title}
                            </p>
                            <p
                              className={cn(
                                "mt-0.5 font-mono text-[10px]",
                                isPriveChrome
                                  ? "text-[#9D9589]"
                                  : "text-[#666666]"
                              )}
                            >
                              {g.serialCode} · {g.gsmWeight}
                            </p>
                            <div className="mt-1 flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-bold tabular-nums">
                                {formatInr(g.priceInr)}
                              </span>
                              <div className="flex items-center gap-1">
                                {g.swatches.slice(0, 5).map((sw) => (
                                  <span
                                    key={sw.id}
                                    style={{
                                      backgroundColor: sw.hex,
                                      borderColor: sw.borderHex || sw.hex,
                                    }}
                                    className="h-2.5 w-2.5 rounded-full border"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pages */}
              {matchingPages.length > 0 ? (
                <div>
                  <p
                    className={cn(
                      "mb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em]",
                      isPriveChrome ? "text-[#C9A96E]" : "text-[#666666]"
                    )}
                  >
                    Pages &amp; Destinations
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {matchingPages.map((page) => (
                      <Link
                        key={page.href}
                        href={page.href}
                        onClick={onClose}
                        className={cn(
                          "group flex flex-col justify-between rounded-xl border p-3 transition-colors",
                          isPriveChrome
                            ? "border-white/10 bg-white/[0.03] hover:border-[#C9A96E]/60"
                            : "border-black/8 bg-[#FAFAFB] hover:border-[#0A0A0A]"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-syne text-xs font-bold uppercase">
                            {page.label}
                          </span>
                          <ArrowRight className="h-3 w-3 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </div>
                        <span
                          className={cn(
                            "mt-1 text-[10px]",
                            isPriveChrome ? "text-[#9D9589]" : "text-[#666666]"
                          )}
                        >
                          {page.meta}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
