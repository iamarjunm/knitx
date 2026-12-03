"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Check,
  LayoutGrid,
  Layers,
  Loader2,
  Lock,
  LogIn,
  Play,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { useVault } from "@/context/VaultContext";
import OfferGameWidget from "@/components/OfferGameWidget";
import {
  CORE_COLLECTION_GARMENTS,
  coreGarmentToProduct,
  type CoreCollection,
  type CoreColor,
  type CoreGarment,
  type CoreSwatch,
} from "@/lib/core-catalog";
import { FLAGSHIP_MEDIA, cleanFlagshipText } from "@/lib/flagship-media";
import type { DropCampaign } from "@/lib/types";
import { cn, formatInr } from "@/lib/utils";

interface FlagshipCoreClientProps {
  drop: DropCampaign;
}

type SortOption = "featured" | "price_asc" | "price_desc" | "gsm_desc";

const CORE_TOP_MEASUREMENTS = [
  { size: "S", chest: '44"', length: '26.5"', shoulder: '21.0"', sleeve: '23.0"' },
  { size: "M", chest: '46"', length: '27.5"', shoulder: '22.0"', sleeve: '23.5"' },
  { size: "L", chest: '48"', length: '28.5"', shoulder: '23.0"', sleeve: '24.0"' },
  { size: "XL", chest: '51"', length: '29.5"', shoulder: '24.0"', sleeve: '24.5"' },
] as const;

const CORE_JOGGER_MEASUREMENTS = [
  { size: "S", waist: '28–30"', hip: '42"', rise: '13.0"', inseam: '30.5"' },
  { size: "M", waist: '30–32"', hip: '44"', rise: '13.5"', inseam: '31.0"' },
  { size: "L", waist: '32–34"', hip: '46"', rise: '14.0"', inseam: '31.5"' },
  { size: "XL", waist: '34–36"', hip: '48"', rise: '14.5"', inseam: '32.0"' },
] as const;

function getActiveSwatchForGarment(
  garment: CoreGarment,
  swatchMap: Record<string, string>
): CoreSwatch {
  const targetId = swatchMap[garment._id] || garment.defaultSwatchId;
  return (
    garment.swatches.find((s) => s.id === targetId) || garment.swatches[0]
  );
}

function parseGsmValue(gsmWeight: string): number {
  const match = gsmWeight.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

export default function FlagshipCoreClient({
  drop: _drop,
}: FlagshipCoreClientProps) {
  void _drop;
  const { config, resolvedPalette } = useStorefrontConfig();
  const { user, setAuthModalOpen } = useAuth();
  const { waitlistPass, isVaultUnlocked, joinWaitlist, addToCart, setCartOpen } =
    useVault();

  const [mounted, setMounted] = useState(false);
  const [activeToneFilter, setActiveToneFilter] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null
  );
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [gridDensity, setGridDensity] = useState<3 | 4>(3);
  const [fitGuideOpen, setFitGuideOpen] = useState(false);
  const [quickAddedKey, setQuickAddedKey] = useState<string | null>(null);

  // Admin-editable Core garments (falls back to starter catalog)
  const coreGarments = useMemo<CoreGarment[]>(() => {
    const custom = (config.coreStore as { garments?: CoreGarment[] })?.garments;
    return Array.isArray(custom) && custom.length > 0
      ? custom
      : CORE_COLLECTION_GARMENTS;
  }, [config.coreStore]);

  const [selectedSwatches, setSelectedSwatches] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    for (const garment of CORE_COLLECTION_GARMENTS) {
      initial[garment._id] = garment.defaultSwatchId;
    }
    return initial;
  });

  // Monochrome Set Builder state
  const topGarments = useMemo(
    () =>
      coreGarments.filter(
        (g) =>
          g.category.toLowerCase().includes("hoodie") ||
          g.category.toLowerCase().includes("sweatshirt") ||
          g.category.toLowerCase().includes("crewneck")
      ),
    [coreGarments]
  );
  const bottomGarments = useMemo(
    () =>
      coreGarments.filter(
        (g) =>
          g.category.toLowerCase().includes("jogger") ||
          g.category.toLowerCase().includes("trouser")
      ),
    [coreGarments]
  );

  const [setTopId, setSetTopId] = useState<string>(
    topGarments[0]?._id || coreGarments[0]?._id || ""
  );
  const [setBottomId, setSetBottomId] = useState<string>(
    bottomGarments[0]?._id || coreGarments[coreGarments.length - 1]?._id || ""
  );
  const [setToneId, setSetToneId] = useState<string>("washed-obsidian");
  const [setTopSize, setSetTopSize] = useState<string>("L");
  const [setBottomSize, setSetBottomSize] = useState<string>("L");
  const [setNotice, setSetNotice] = useState<string | null>(null);

  // Community Waitlist & Account Access Gate State
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [waitlistSuccessNote, setWaitlistSuccessNote] = useState<string | null>(
    null
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const activePalette = useMemo<CoreColor[]>(() => {
    const active = (config.coreStore?.palette || [])
      .filter((c) => c.active)
      .slice()
      .sort((a, b) => a.order - b.order);
    return active.length > 0 ? active : config.coreStore?.palette || [];
  }, [config.coreStore?.palette]);

  const heroCollections = useMemo<CoreCollection[]>(() => {
    const cols = (config.coreStore?.collections || [])
      .slice()
      .sort((a, b) => a.order - b.order);
    const featured = cols.filter((c) => c.featuredOnCoreHero);
    return featured.length > 0 ? featured : cols;
  }, [config.coreStore?.collections]);

  // Honor ?collection=<slug> and ?color=<id> deep links
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const colSlug = params.get("collection");
    const colorParam = params.get("color");
    if (colSlug) {
      const matched = heroCollections.find(
        (c) => c.slug === colSlug || c.id === colSlug
      );
      if (matched) {
        setActiveCollectionId(matched.id);
      }
    }
    if (colorParam) {
      const matchedColor = activePalette.find(
        (c) => c.id.toLowerCase() === colorParam.toLowerCase()
      );
      if (matchedColor) {
        setActiveToneFilter(matchedColor.id);
        setSetToneId(matchedColor.id);
      }
    }
  }, [heroCollections, activePalette]);

  useEffect(() => {
    if (mounted && user) {
      setMemberName((prev) => prev || user.displayName || "");
      setMemberEmail((prev) => prev || user.email || "");
    }
  }, [mounted, user]);

  const accentColor =
    resolvedPalette.accent || config.accentColor || "#E11D2E";
  const coreTitle = config.coreStore?.title || config.coreTitle || "KNITX CORE";
  const coreSubtitle =
    config.coreStore?.subtitle ||
    config.coreSubtitle ||
    "Heavyweight 400–460 GSM hoodies, sweatshirts, and joggers in 8 mineral tones with subtle signature KNITX branding.";
  const bundleDiscountInr = config.coreStore?.bundleDiscountInr ?? 0;

  const effectiveAccessMode = mounted
    ? config.coreStore?.accessMode || config.coreAccessMode || "open"
    : "open";
  const safeWaitlistPass = mounted ? waitlistPass : null;
  const safeUser = mounted ? user : null;
  const safeDropAdmitted = mounted && isVaultUnlocked;

  const hasCoreAccess = useMemo(() => {
    if (effectiveAccessMode === "open") return true;
    if (!mounted) return false;
    if (effectiveAccessMode === "locked") return safeDropAdmitted;
    return safeDropAdmitted || Boolean(safeWaitlistPass) || Boolean(safeUser);
  }, [
    mounted,
    effectiveAccessMode,
    safeDropAdmitted,
    safeWaitlistPass,
    safeUser,
  ]);

  const categoryTabs = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ value: string; label: string }> = [
      { value: "ALL", label: "ALL" },
    ];
    for (const cat of config.coreStore?.categories || []) {
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push({ value: cat, label: cat.toUpperCase() });
      }
    }
    for (const garment of coreGarments) {
      if (garment.category && !seen.has(garment.category)) {
        seen.add(garment.category);
        list.push({
          value: garment.category,
          label: garment.category.toUpperCase(),
        });
      }
    }
    return list;
  }, [config.coreStore?.categories, coreGarments]);

  const activeCollection = useMemo(
    () => heroCollections.find((c) => c.id === activeCollectionId) || null,
    [heroCollections, activeCollectionId]
  );

  const filteredGarments = useMemo(() => {
    const base = coreGarments.filter((garment) => {
      const matchesCategory =
        activeCategory === "ALL" ||
        garment.category.toLowerCase() === activeCategory.toLowerCase();
      const matchesTone =
        activeToneFilter === "all" ||
        garment.swatches.some((s) => s.id === activeToneFilter);
      const matchesCollection =
        !activeCollection ||
        (activeCollection.garmentIds && activeCollection.garmentIds.length > 0
          ? activeCollection.garmentIds.includes(garment._id)
          : activeCollection.categories.some(
              (cat) => cat.toLowerCase() === garment.category.toLowerCase()
            ));
      return matchesCategory && matchesTone && matchesCollection;
    });

    if (sortBy === "price_asc") {
      return [...base].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "price_desc") {
      return [...base].sort((a, b) => b.priceInr - a.priceInr);
    }
    if (sortBy === "gsm_desc") {
      return [...base].sort(
        (a, b) => parseGsmValue(b.gsmWeight) - parseGsmValue(a.gsmWeight)
      );
    }
    return base;
  }, [coreGarments, activeCategory, activeToneFilter, activeCollection, sortBy]);

  const handleSelectGlobalTone = (toneId: string) => {
    setActiveToneFilter(toneId);
    if (toneId !== "all") {
      setSetToneId(toneId);
      setSelectedSwatches((prev) => {
        const next = { ...prev };
        for (const garment of coreGarments) {
          if (garment.swatches.some((s) => s.id === toneId)) {
            next[garment._id] = toneId;
          }
        }
        return next;
      });
    }
  };

  const handleCardSwatchClick = (
    e: React.MouseEvent,
    garmentId: string,
    swatchId: string
  ) => {
    e.stopPropagation();
    setSelectedSwatches((prev) => ({
      ...prev,
      [garmentId]: swatchId,
    }));
  };

  const handleQuickAddSize = (
    garment: CoreGarment,
    swatch: CoreSwatch,
    size: string
  ) => {
    const canOpenCorePage =
      effectiveAccessMode === "open" || (mounted && hasCoreAccess);
    if (!canOpenCorePage) {
      scrollToElement("core-access");
      return;
    }
    const payload = coreGarmentToProduct(garment, swatch);
    const res = addToCart(payload, size);
    if (res.ok) {
      const key = `${garment._id}:${size}`;
      setQuickAddedKey(key);
      window.setTimeout(() => {
        setQuickAddedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    }
  };

  const selectedSetTop =
    topGarments.find((g) => g._id === setTopId) ||
    topGarments[0] ||
    coreGarments[0];
  const selectedSetBottom =
    bottomGarments.find((g) => g._id === setBottomId) ||
    bottomGarments[0] ||
    coreGarments[coreGarments.length - 1];
  const selectedSetColor =
    activePalette.find((c) => c.id === setToneId) || activePalette[0];

  const setGrossInr =
    (selectedSetTop?.priceInr || 0) + (selectedSetBottom?.priceInr || 0);
  const setNetInr = Math.max(0, setGrossInr - bundleDiscountInr);

  const handleAddFullSetToBag = () => {
    const canOpenCorePage =
      effectiveAccessMode === "open" || (mounted && hasCoreAccess);
    if (!canOpenCorePage) {
      scrollToElement("core-access");
      return;
    }
    if (!selectedSetTop || !selectedSetBottom) return;
    const topSwatch =
      selectedSetTop.swatches.find((s) => s.id === setToneId) ||
      selectedSetTop.swatches[0];
    const bottomSwatch =
      selectedSetBottom.swatches.find((s) => s.id === setToneId) ||
      selectedSetBottom.swatches[0];

    const r1 = addToCart(
      coreGarmentToProduct(selectedSetTop, topSwatch),
      setTopSize
    );
    const r2 = addToCart(
      coreGarmentToProduct(selectedSetBottom, bottomSwatch),
      setBottomSize
    );
    if (r1.ok && r2.ok) {
      setSetNotice(
        `Added ${selectedSetTop.title} (${setTopSize}) + ${selectedSetBottom.title} (${setBottomSize}) to your bag.`
      );
      setCartOpen(true);
    } else {
      setSetNotice(
        cleanFlagshipText(r1.message || r2.message || "Unable to add set.")
      );
    }
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectCollectionCard = (colId: string) => {
    setActiveCollectionId((prev) => (prev === colId ? null : colId));
    setActiveCategory("ALL");
    scrollToElement("core-studio");
  };

  const handleJoinCommunityWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistError(null);
    setWaitlistSuccessNote(null);

    if (!memberName.trim() || !memberEmail.trim()) {
      setWaitlistError(
        "Enter your full name and email to unlock community access."
      );
      return;
    }

    setWaitlistSubmitting(true);
    try {
      const pass = await joinWaitlist(memberName.trim(), memberEmail.trim());
      setWaitlistSuccessNote(
        `Pass #${String(pass.position).padStart(4, "0")} activated.`
      );
    } catch (err) {
      setWaitlistError(
        err instanceof Error
          ? err.message
          : "Unable to register your community pass. Please try again."
      );
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const activeStudioTone =
    activeToneFilter === "all"
      ? activePalette[0]
      : activePalette.find((t) => t.id === activeToneFilter) || activePalette[0];

  const activeToneLabel =
    activeToneFilter === "all"
      ? "ALL TONES"
      : activePalette
          .find((t) => t.id === activeToneFilter)
          ?.name.toUpperCase() || "ALL TONES";

  // Up-Down Mosaic explicit collection cards
  const uniformCollection =
    heroCollections.find((c) => c.id === "monochrome-sets") ||
    heroCollections[3] ||
    heroCollections[0];
  const hoodiesCollection =
    heroCollections.find((c) => c.id === "heavyweight-hoodies") ||
    heroCollections[0];
  const sweatshirtsCollection =
    heroCollections.find((c) => c.id === "studio-sweatshirts") ||
    heroCollections[1] ||
    heroCollections[0];

  return (
    <div
      style={{
        backgroundColor: resolvedPalette.bg,
        color: resolvedPalette.ink,
      }}
      className="kx-surface-texture min-h-screen overflow-x-clip"
    >
      {/* ================================================================= */}
      {/* SECTION 1 — 3-PART TOP BAR + UP-DOWN ASYMMETRIC EDITORIAL HERO    */}
      {/* ================================================================= */}
      <section
        style={{ borderColor: resolvedPalette.border }}
        className="border-b pt-16 pb-12 sm:pt-20 sm:pb-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          {/* Crisp 3-Part Architectural Top Meta Bar */}
          <div
            style={{
              borderColor: resolvedPalette.border,
              color: resolvedPalette.muted,
            }}
            className="mb-7 grid grid-cols-1 items-center gap-2 border-y py-2.5 font-mono text-[9px] tracking-[0.14em] uppercase sm:mb-9 sm:grid-cols-3 sm:py-3 sm:text-[10px] sm:tracking-[0.18em]"
          >
            <div
              style={{ color: resolvedPalette.ink }}
              className="flex items-center gap-2"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span className="font-bold">
                {coreTitle} · ESSENTIAL WARDROBE
              </span>
            </div>

            <div className="text-left sm:text-center">
              <span>400–460 GSM · HOODIES · SWEATSHIRTS · JOGGERS</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <span style={{ color: resolvedPalette.ink }} className="font-semibold">
                {activePalette.length} MINERAL TONES
                {bundleDiscountInr > 0
                  ? ` · SETS SAVE ₹${bundleDiscountInr}`
                  : ""}
              </span>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setFitGuideOpen(true)}
                style={{
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.ink,
                }}
                className="inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase hover:opacity-75"
              >
                <Ruler className="h-2.5 w-2.5" />
                <span>FIT GUIDE</span>
              </button>
            </div>
          </div>

          {/* Asymmetric "Up-Down" Split Editorial Hero (12 Columns) */}
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT (5 COLS): Stacked Monumental Display + Rich Sandstone 8-Mineral Swatch Studio */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase"
                >
                  PERMANENT STUDIO COLLECTION · INDIA
                </p>

                <h1 className="mt-3 font-syne text-5xl leading-[0.88] font-extrabold tracking-[-0.04em] uppercase sm:text-6xl xl:text-[68px]">
                  <span className="block">KNITX</span>
                  <span className="block">CORE</span>
                </h1>

                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-3 font-poster text-xl leading-none tracking-[0.04em] uppercase sm:text-2xl"
                >
                  COMMON SILHOUETTES · ELEVATED WEIGHT
                </p>

                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-3 max-w-md text-sm leading-relaxed"
                >
                  {coreSubtitle}
                </p>

                {/* Rich Warm Sandstone Interactive 8-Mineral Swatch Studio Panel */}
                <div
                  style={{
                    backgroundColor: resolvedPalette.surface,
                    borderColor: resolvedPalette.border,
                  }}
                  className="kx-card mt-6 border p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{
                          backgroundColor:
                            activeStudioTone?.hex || "#161618",
                        }}
                      />
                      <span>
                        {activeStudioTone?.name.toUpperCase() || "MINERAL"} ·{" "}
                        {activeStudioTone?.hex || "#161618"}
                      </span>
                    </div>
                    <span
                      style={{
                        backgroundColor: resolvedPalette.ink,
                        color: resolvedPalette.bg,
                      }}
                      className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em]"
                    >
                      {activeToneFilter === "all" ? "8 TONES" : "FILTER ACTIVE"}
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-8 gap-1.5 sm:gap-2">
                    {activePalette.map((tone) => {
                      const isActive =
                        activeToneFilter === tone.id ||
                        (activeToneFilter === "all" &&
                          activeStudioTone?.id === tone.id);
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          suppressHydrationWarning
                          onClick={() =>
                            handleSelectGlobalTone(
                              activeToneFilter === tone.id ? "all" : tone.id
                            )
                          }
                          title={`${tone.name} (${tone.hex})`}
                          aria-label={`Filter Core by ${tone.name}`}
                          className={cn(
                            "group relative flex aspect-square w-full cursor-pointer items-center justify-center border transition-transform hover:scale-105",
                            isActive
                              ? "ring-2 ring-offset-1 ring-current"
                              : "border-black/15"
                          )}
                          style={{
                            backgroundColor: tone.hex,
                            borderColor: tone.borderHex || "rgba(0,0,0,0.18)",
                          }}
                        >
                          <span className="sr-only">{tone.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{ color: resolvedPalette.muted }}
                    className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em]"
                  >
                    <span>TAP SWATCH TO FILTER SILHOUETTES</span>
                    {activeToneFilter !== "all" ? (
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => handleSelectGlobalTone("all")}
                        style={{ color: resolvedPalette.ink }}
                        className="cursor-pointer font-bold underline underline-offset-2"
                      >
                        RESET ×
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Dual Action Buttons */}
              <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => scrollToElement("core-studio")}
                  style={{
                    backgroundColor: resolvedPalette.ink,
                    color: resolvedPalette.bg,
                  }}
                  className="kx-btn-primary inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-5 py-3.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition-opacity hover:opacity-85"
                >
                  <span>EXPLORE {coreGarments.length} SILHOUETTES</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => scrollToElement("monochrome-set")}
                  style={{
                    borderColor: resolvedPalette.border,
                    backgroundColor: resolvedPalette.surface,
                    color: resolvedPalette.ink,
                  }}
                  className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 border px-5 py-3.5 font-mono text-[11px] font-bold tracking-[0.14em] uppercase transition-opacity hover:opacity-80"
                >
                  <span>
                    {bundleDiscountInr > 0
                      ? `BUILD A SET · SAVE ₹${bundleDiscountInr}`
                      : "BUILD MONOCHROME SET"}
                  </span>
                </button>
              </div>
            </div>

            {/* RIGHT (7 COLS): EXACT "UP-DOWN" ASYMMETRIC EDITORIAL MOSAIC */}
            <div className="flex flex-col gap-3 lg:col-span-7">
              <div
                id="kx-core-hero-collections"
                className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:gap-3.5"
              >
                {/* Left Tall Full-Height Portrait Card (7 cols on sm+) */}
                {uniformCollection ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    data-collection-id={uniformCollection.id}
                    onClick={() =>
                      handleSelectCollectionCard(uniformCollection.id)
                    }
                    style={{
                      borderColor:
                        activeCollectionId === uniformCollection.id
                          ? resolvedPalette.ink
                          : resolvedPalette.border,
                    }}
                    className={cn(
                      "kx-card group relative min-h-[340px] cursor-pointer overflow-hidden border bg-[#0A0A0A] text-left sm:col-span-7 sm:min-h-[490px]",
                      activeCollectionId === uniformCollection.id
                        ? "ring-2 ring-current"
                        : ""
                    )}
                  >
                    <Image
                      src={FLAGSHIP_MEDIA.coreJoggerSet}
                      alt="Core Uniform — Monochrome Heavyweight Set"
                      fill
                      sizes="(max-width: 640px) 100vw, 42vw"
                      className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <span className="absolute top-3 left-3 bg-[#0A0A0A]/90 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white">
                      {bundleDiscountInr > 0
                        ? uniformCollection.badge || `SAVE ₹${bundleDiscountInr}`
                        : uniformCollection.badge &&
                            !/save/i.test(uniformCollection.badge)
                          ? uniformCollection.badge
                          : "04 · SETS"}
                    </span>
                    <div className="relative z-10 flex h-full flex-col justify-end p-5 text-white">
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/75">
                        01 · CORE UNIFORM · DEEP ESPRESSO &amp; MINERAL SLATE
                      </span>
                      <h2 className="kx-display mt-1.5 text-xl sm:text-2xl">
                        {uniformCollection.title}
                      </h2>
                    </div>
                  </button>
                ) : null}

                {/* Right Stacked "Up-Down" Column (5 cols on sm+, 2 stacked plates) */}
                <div className="grid grid-cols-1 gap-3 sm:col-span-5 sm:grid-rows-2 sm:gap-3.5">
                  {/* Top ("Up") Plate */}
                  {hoodiesCollection ? (
                    <button
                      type="button"
                      suppressHydrationWarning
                      data-collection-id={hoodiesCollection.id}
                      onClick={() =>
                        handleSelectCollectionCard(hoodiesCollection.id)
                      }
                      style={{
                        borderColor:
                          activeCollectionId === hoodiesCollection.id
                            ? resolvedPalette.ink
                            : resolvedPalette.border,
                      }}
                      className={cn(
                        "kx-card group relative min-h-[210px] cursor-pointer overflow-hidden border bg-[#0A0A0A] text-left sm:min-h-[238px]",
                        activeCollectionId === hoodiesCollection.id
                          ? "ring-2 ring-current"
                          : ""
                      )}
                    >
                      <Image
                        src={FLAGSHIP_MEDIA.coreHoodieObsidian}
                        alt="460 GSM Heavyweight Hoodies"
                        fill
                        sizes="(max-width: 640px) 100vw, 28vw"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="relative z-10 flex h-full flex-col justify-end p-4 text-white">
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80">
                          460 GSM · HOODIES
                        </span>
                        <h3 className="kx-display mt-1 text-base leading-tight">
                          {hoodiesCollection.title}
                        </h3>
                      </div>
                    </button>
                  ) : null}

                  {/* Bottom ("Down") Plate */}
                  {sweatshirtsCollection ? (
                    <button
                      type="button"
                      suppressHydrationWarning
                      data-collection-id={sweatshirtsCollection.id}
                      onClick={() =>
                        handleSelectCollectionCard(sweatshirtsCollection.id)
                      }
                      style={{
                        borderColor:
                          activeCollectionId === sweatshirtsCollection.id
                            ? resolvedPalette.ink
                            : resolvedPalette.border,
                      }}
                      className={cn(
                        "kx-card group relative min-h-[210px] cursor-pointer overflow-hidden border bg-[#0A0A0A] text-left sm:min-h-[238px]",
                        activeCollectionId === sweatshirtsCollection.id
                          ? "ring-2 ring-current"
                          : ""
                      )}
                    >
                      <Image
                        src={FLAGSHIP_MEDIA.core8ColorMacro}
                        alt="8 Mineral Tones Sweatshirts"
                        fill
                        sizes="(max-width: 640px) 100vw, 28vw"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="relative z-10 flex h-full flex-col justify-end p-4 text-white">
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80">
                          8 MINERAL TONES · SWEATSHIRTS
                        </span>
                        <h3 className="kx-display mt-1 text-base leading-tight">
                          {sweatshirtsCollection.title}
                        </h3>
                      </div>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Multi-Tone Clickable Collection Switcher Strip Directly Beneath Mosaic */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {heroCollections.map((col, idx) => {
                  const selected = activeCollectionId === col.id;
                  const safeBadge =
                    bundleDiscountInr > 0
                      ? col.badge || `0${idx + 1}`
                      : col.badge && !/save/i.test(col.badge)
                        ? col.badge
                        : `0${idx + 1}`;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleSelectCollectionCard(col.id)}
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
                      className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-left transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="block truncate font-mono text-[9px] font-bold uppercase tracking-[0.12em]">
                          {col.title}
                        </span>
                        <span className="block truncate font-mono text-[8px] opacity-70 uppercase">
                          {safeBadge}
                        </span>
                      </div>
                      <ArrowRight className="h-3 w-3 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* OPTIONAL ADMIN-ENABLED OFFER MINI-GAME                            */}
      {/* ================================================================= */}
      {config.engagement?.gameEnabled &&
      config.engagement?.gameType !== "none" ? (
        <section
          style={{
            backgroundColor: resolvedPalette.surface,
            borderColor: resolvedPalette.border,
          }}
          className="border-b py-8 sm:py-10"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <OfferGameWidget pageKey="core" source="core_game" />
          </div>
        </section>
      ) : null}

      {/* ================================================================= */}
      {/* OPTIONAL ACCESS GATE                                              */}
      {/* ================================================================= */}
      {effectiveAccessMode !== "open" ? (
        <section
          id="core-access"
          style={{ borderColor: resolvedPalette.border }}
          className="scroll-mt-24 border-b py-8 sm:py-10"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            {mounted && hasCoreAccess ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col justify-between gap-4 bg-[#0A0A0A] px-5 py-5 text-[#FFFFFF] sm:px-8 lg:flex-row lg:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0A0A0A]">
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                    CORE MEMBER ACCESS ACTIVE
                  </span>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => scrollToElement("core-studio")}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-[#FFFFFF] px-5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase"
                >
                  <span>SHOP CORE STUDIO</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ) : (
              <div
                style={{
                  backgroundColor: resolvedPalette.surface,
                  borderColor: resolvedPalette.border,
                }}
                className="border p-5 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-5">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase">
                      COMMUNITY PRIORITY ACCESS
                    </span>
                    <h2 className="mt-2 font-syne text-2xl font-extrabold uppercase">
                      Join the waitlist or sign in for Core access.
                    </h2>
                  </div>
                  <div className="space-y-3 lg:col-span-7">
                    <form
                      onSubmit={handleJoinCommunityWaitlist}
                      className="flex flex-col gap-2.5 sm:flex-row"
                    >
                      <input
                        type="text"
                        suppressHydrationWarning
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        placeholder="Full Name"
                        required
                        className="min-h-[42px] flex-1 border border-zinc-300 bg-white px-3.5 text-sm text-black"
                      />
                      <input
                        type="email"
                        suppressHydrationWarning
                        value={memberEmail}
                        onChange={(e) => setMemberEmail(e.target.value)}
                        placeholder="you@domain.com"
                        required
                        className="min-h-[42px] flex-1 border border-zinc-300 bg-white px-3.5 text-sm text-black"
                      />
                      <button
                        type="submit"
                        suppressHydrationWarning
                        disabled={waitlistSubmitting}
                        className="min-h-[42px] cursor-pointer bg-[#0A0A0A] px-5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#FFFFFF] uppercase"
                      >
                        {waitlistSubmitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "UNLOCK"
                        )}
                      </button>
                    </form>
                    {waitlistError ? (
                      <p className="flex items-center gap-1.5 text-xs">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>{waitlistError}</span>
                      </p>
                    ) : null}
                    {waitlistSuccessNote ? (
                      <p className="font-mono text-xs text-emerald-700">
                        {waitlistSuccessNote}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setAuthModalOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase underline"
                    >
                      <LogIn className="h-3 w-3" />
                      <span>Sign in with existing account</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* ================================================================= */}
      {/* SECTION 2 — STICKY FILTER / SORT / DENSITY BAR & CATALOG GRID     */}
      {/* ================================================================= */}
      <section id="core-studio" className="scroll-mt-20 py-10 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-3 pb-6 sm:pb-8 md:flex-row md:items-end">
            <div>
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase"
              >
                {activePalette.length}-COLOR MINERAL PALETTE · GARMENT-DYED
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <h2 className="kx-display text-2xl sm:text-4xl">
                  {activeCollection
                    ? activeCollection.title
                    : "CORE SILHOUETTES"}
                </h2>
                {activeCollection ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveCollectionId(null)}
                    style={{
                      borderColor: resolvedPalette.border,
                      color: resolvedPalette.muted,
                    }}
                    className="cursor-pointer border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] hover:opacity-75"
                  >
                    CLEAR COLLECTION ×
                  </button>
                ) : null}
              </div>
            </div>
            <p
              style={{ color: resolvedPalette.muted }}
              className="font-mono text-[10px] tracking-[0.16em] uppercase sm:text-[11px]"
            >
              SHOWING{" "}
              <span
                style={{ color: resolvedPalette.ink }}
                className="font-semibold"
              >
                {filteredGarments.length}
              </span>{" "}
              OF {coreGarments.length} PIECES · {activeToneLabel}
            </p>
          </div>

          {/* Sticky Interactive Filter, Sort & Grid Density Strip */}
          <div
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
            }}
            className="sticky top-[60px] z-20 mb-8 space-y-4 border-y py-4 sm:mb-10 sm:py-5"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                style={{ color: resolvedPalette.muted }}
                className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
              >
                <SlidersHorizontal
                  style={{ color: resolvedPalette.ink }}
                  className="h-3.5 w-3.5"
                />
                <span>PALETTE ({activePalette.length})</span>
                <span className="opacity-30">·</span>
                <span style={{ color: resolvedPalette.ink }}>
                  {activeToneLabel}
                </span>
              </div>

              <div
                id="kx-core-palette-bar"
                className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:flex-wrap lg:overflow-visible"
              >
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => handleSelectGlobalTone("all")}
                  style={
                    activeToneFilter === "all"
                      ? {
                          backgroundColor: resolvedPalette.ink,
                          borderColor: resolvedPalette.ink,
                          color: resolvedPalette.bg,
                        }
                      : {
                          backgroundColor: resolvedPalette.surface,
                          borderColor: resolvedPalette.border,
                          color: resolvedPalette.muted,
                        }
                  }
                  className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-4 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors"
                >
                  ALL TONES
                </button>

                {activePalette.map((tone) => {
                  const isActive = activeToneFilter === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      suppressHydrationWarning
                      data-color-id={tone.id}
                      onClick={() => handleSelectGlobalTone(tone.id)}
                      style={
                        isActive
                          ? {
                              backgroundColor: resolvedPalette.surface,
                              borderColor: resolvedPalette.ink,
                              color: resolvedPalette.ink,
                            }
                          : {
                              backgroundColor: resolvedPalette.bg,
                              borderColor: resolvedPalette.border,
                              color: resolvedPalette.muted,
                            }
                      }
                      className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-all"
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: tone.hex,
                          boxShadow: tone.borderHex
                            ? `inset 0 0 0 1px ${tone.borderHex}`
                            : "inset 0 0 0 1px rgba(0,0,0,0.08)",
                        }}
                      />
                      <span>{tone.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{ borderColor: resolvedPalette.border }}
              className="flex flex-col gap-3 border-t pt-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                {categoryTabs.map((tab) => {
                  const isSelected = activeCategory === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setActiveCategory(tab.value)}
                      style={
                        isSelected
                          ? {
                              backgroundColor: resolvedPalette.ink,
                              color: resolvedPalette.bg,
                            }
                          : {
                              color: resolvedPalette.muted,
                            }
                      }
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center whitespace-nowrap px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors sm:text-[11px]"
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  suppressHydrationWarning
                  aria-label="Sort Core silhouettes"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  style={{
                    backgroundColor: resolvedPalette.surface,
                    borderColor: resolvedPalette.border,
                    color: resolvedPalette.ink,
                  }}
                  className="h-9 border px-3 font-mono text-[10px] uppercase tracking-[0.12em]"
                >
                  <option value="featured">SORT: FEATURED</option>
                  <option value="price_asc">PRICE: LOW → HIGH</option>
                  <option value="price_desc">PRICE: HIGH → LOW</option>
                  <option value="gsm_desc">HEAVIEST GSM</option>
                </select>

                <div
                  style={{ borderColor: resolvedPalette.border }}
                  className="hidden items-center border lg:inline-flex"
                >
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setGridDensity(3)}
                    style={
                      gridDensity === 3
                        ? {
                            backgroundColor: resolvedPalette.ink,
                            color: resolvedPalette.bg,
                          }
                        : { color: resolvedPalette.muted }
                    }
                    className="inline-flex h-9 cursor-pointer items-center gap-1 px-2.5 font-mono text-[10px] uppercase"
                  >
                    <LayoutGrid className="h-3 w-3" />
                    <span>3-COL</span>
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setGridDensity(4)}
                    style={
                      gridDensity === 4
                        ? {
                            backgroundColor: resolvedPalette.ink,
                            color: resolvedPalette.bg,
                          }
                        : { color: resolvedPalette.muted }
                    }
                    className="inline-flex h-9 cursor-pointer items-center gap-1 px-2.5 font-mono text-[10px] uppercase"
                  >
                    <LayoutGrid className="h-3 w-3" />
                    <span>4-COL</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Elevated Product Grid */}
          {filteredGarments.length === 0 ? (
            <div
              style={{
                backgroundColor: resolvedPalette.surface,
                borderColor: resolvedPalette.border,
              }}
              className="border px-6 py-16 text-center"
            >
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[11px] tracking-[0.18em] uppercase"
              >
                NO SILHOUETTES MATCH THIS FILTER COMBINATION
              </p>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setActiveCategory("ALL");
                  setActiveToneFilter("all");
                  setActiveCollectionId(null);
                }}
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="mt-5 min-h-[42px] cursor-pointer px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div
              id="kx-core-catalog-grid"
              className={cn(
                "grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12",
                gridDensity === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
              )}
            >
              {filteredGarments.map((garment) => {
                const activeSwatch = getActiveSwatchForGarment(
                  garment,
                  selectedSwatches
                );
                const hoverSwatch =
                  garment.swatches.find((s) => s.id !== activeSwatch.id) ||
                  activeSwatch;
                const productHref = `/core/${garment._id}?color=${activeSwatch.id}`;
                const canOpenCorePage =
                  effectiveAccessMode === "open" || (mounted && hasCoreAccess);

                const imageFrameContent = (
                  <>
                    <Image
                      src={activeSwatch.imageUrl}
                      alt={`${garment.title} — ${activeSwatch.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-0"
                    />
                    <Image
                      src={
                        hoverSwatch.imageUrl !== activeSwatch.imageUrl
                          ? hoverSwatch.imageUrl
                          : FLAGSHIP_MEDIA.core8ColorMacro
                      }
                      alt={`${garment.title} alternate detail`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                    />

                    <div
                      style={{
                        backgroundColor: resolvedPalette.bg,
                        color: resolvedPalette.ink,
                      }}
                      className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase"
                    >
                      {garment.gsmWeight}
                    </div>

                    {!canOpenCorePage ? (
                      <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#0A0A0A] uppercase">
                        <Lock className="h-2.5 w-2.5" />
                        <span>PREVIEW</span>
                      </div>
                    ) : null}
                  </>
                );

                return (
                  <article
                    key={garment._id}
                    style={{
                      backgroundColor: resolvedPalette.surface,
                      borderColor: resolvedPalette.border,
                    }}
                    className="kx-card group flex flex-col border p-3"
                  >
                    {canOpenCorePage ? (
                      <Link
                        href={productHref}
                        aria-label={`View ${garment.title} in ${activeSwatch.name}`}
                        style={{ backgroundColor: resolvedPalette.bg }}
                        className="kx-card-media relative block w-full overflow-hidden focus:outline-none focus-visible:ring-2"
                      >
                        {imageFrameContent}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => scrollToElement("core-access")}
                        aria-label={`${garment.title} — access required`}
                        style={{ backgroundColor: resolvedPalette.bg }}
                        className="kx-card-media relative block w-full cursor-pointer overflow-hidden text-left focus:outline-none"
                      >
                        {imageFrameContent}
                      </button>
                    )}

                    {/* Quick-Add Size Strip (1-tap direct add to bag) */}
                    <div
                      style={{ borderColor: resolvedPalette.border }}
                      className="mt-3 grid grid-cols-4 gap-1.5 border-b pb-3"
                    >
                      {garment.sizes.slice(0, 4).map((size) => {
                        const isJustAdded =
                          quickAddedKey === `${garment._id}:${size}`;
                        return (
                          <button
                            key={size}
                            type="button"
                            suppressHydrationWarning
                            onClick={() =>
                              handleQuickAddSize(garment, activeSwatch, size)
                            }
                            style={
                              isJustAdded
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
                            className="h-8 cursor-pointer border font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors hover:opacity-80"
                          >
                            {isJustAdded ? "ADDED" : size}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-1 flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {garment.swatches.map((swatch) => {
                            const isSelected = swatch.id === activeSwatch.id;
                            return (
                              <button
                                key={swatch.id}
                                type="button"
                                suppressHydrationWarning
                                onClick={(e) =>
                                  handleCardSwatchClick(
                                    e,
                                    garment._id,
                                    swatch.id
                                  )
                                }
                                title={swatch.name}
                                aria-label={`Select ${swatch.name} colorway for ${garment.title}`}
                                aria-pressed={isSelected}
                                className={cn(
                                  "h-4 w-4 cursor-pointer rounded-full transition-transform hover:scale-110",
                                  isSelected
                                    ? "ring-1 ring-current ring-offset-2"
                                    : "opacity-85 hover:opacity-100"
                                )}
                                style={{
                                  backgroundColor: swatch.hex,
                                  boxShadow: swatch.borderHex
                                    ? `inset 0 0 0 1px ${swatch.borderHex}`
                                    : "inset 0 0 0 1px rgba(0,0,0,0.1)",
                                }}
                              />
                            );
                          })}
                        </div>
                        <span
                          style={{ color: resolvedPalette.muted }}
                          className="shrink-0 font-mono text-[9px] tracking-[0.14em] uppercase"
                        >
                          {garment.swatches.length} TONES
                        </span>
                      </div>

                      <Link
                        href={productHref}
                        className="mt-3 block w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="kx-display line-clamp-2 text-sm leading-snug group-hover:underline group-hover:underline-offset-4 sm:text-[15px]">
                            {garment.title}
                          </h3>
                          <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">
                            {formatInr(garment.priceInr)}
                          </span>
                        </div>
                        <div
                          style={{ color: resolvedPalette.muted }}
                          className="mt-1 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase"
                        >
                          <span className="truncate">{activeSwatch.name}</span>
                          <span>{garment.category}</span>
                        </div>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3 — MONOCHROME SET BUILDER (OBSIDIAN STUDIO)              */}
      {/* ================================================================= */}
      {selectedSetTop && selectedSetBottom ? (
        <section
          id="monochrome-set"
          className="scroll-mt-24 border-t border-white/15 bg-[#0A0A0A] py-14 text-[#FFFFFF] sm:py-20"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 overflow-hidden border border-white/15 bg-[#121215] lg:grid-cols-12">
              <div className="relative aspect-[4/3] bg-black/20 lg:col-span-5 lg:aspect-auto">
                <img
                  src={FLAGSHIP_MEDIA.coreJoggerSet}
                  alt="Build your KNITX Core monochrome set"
                  className="h-full w-full object-cover object-center"
                />
                {bundleDiscountInr > 0 ? (
                  <div className="absolute bottom-4 left-4 bg-white px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A]">
                    SAVE {formatInr(bundleDiscountInr)} ON FULL SET
                  </div>
                ) : null}
              </div>

              <div className="space-y-5 p-6 sm:p-8 lg:col-span-7 lg:p-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                      COMPLETE-THE-SET STUDIO · CORE PAIRING
                    </span>
                    <h2 className="kx-display mt-1.5 text-2xl text-white sm:text-4xl">
                      BUILD YOUR MONOCHROME SET
                    </h2>
                  </div>
                  <div className="text-right font-mono">
                    {bundleDiscountInr > 0 ? (
                      <span className="block text-[10px] text-white/55 line-through">
                        {formatInr(setGrossInr)}
                      </span>
                    ) : null}
                    <span className="text-2xl font-bold text-white">
                      {formatInr(setNetInr)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      01 · SELECT TOP
                    </label>
                    <select
                      suppressHydrationWarning
                      value={selectedSetTop._id}
                      onChange={(e) => setSetTopId(e.target.value)}
                      className="h-10 w-full border border-white/20 bg-[#0A0A0A] px-3 font-mono text-xs text-white"
                    >
                      {topGarments.map((g) => (
                        <option key={g._id} value={g._id}>
                          {g.title} ({g.gsmWeight}) — {formatInr(g.priceInr)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      02 · SELECT BOTTOM
                    </label>
                    <select
                      suppressHydrationWarning
                      value={selectedSetBottom._id}
                      onChange={(e) => setSetBottomId(e.target.value)}
                      className="h-10 w-full border border-white/20 bg-[#0A0A0A] px-3 font-mono text-xs text-white"
                    >
                      {bottomGarments.map((g) => (
                        <option key={g._id} value={g._id}>
                          {g.title} ({g.gsmWeight}) — {formatInr(g.priceInr)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      03 · MINERAL TONE ({selectedSetColor?.name})
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {activePalette.map((tone) => {
                        const active = tone.id === selectedSetColor?.id;
                        return (
                          <button
                            key={tone.id}
                            type="button"
                            suppressHydrationWarning
                            onClick={() => setSetToneId(tone.id)}
                            aria-label={`Set tone ${tone.name}`}
                            title={tone.name}
                            style={{ backgroundColor: tone.hex }}
                            className={cn(
                              "h-6 w-6 cursor-pointer rounded-full border border-white/25 transition-transform",
                              active ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#121215]" : ""
                            )}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      TOP SIZE
                    </label>
                    <select
                      suppressHydrationWarning
                      value={setTopSize}
                      onChange={(e) => setSetTopSize(e.target.value)}
                      className="h-10 w-full border border-white/20 bg-[#0A0A0A] px-3 font-mono text-xs text-white"
                    >
                      {selectedSetTop.sizes.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      BOTTOM SIZE
                    </label>
                    <select
                      suppressHydrationWarning
                      value={setBottomSize}
                      onChange={(e) => setSetBottomSize(e.target.value)}
                      className="h-10 w-full border border-white/20 bg-[#0A0A0A] px-3 font-mono text-xs text-white"
                    >
                      {selectedSetBottom.sizes.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleAddFullSetToBag}
                    className="kx-btn-primary inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 bg-white px-7 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A] transition-opacity hover:opacity-90"
                  >
                    <span>
                      ADD FULL SET TO BAG — {formatInr(setNetInr)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {setNotice ? (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
                      {setNotice}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================================= */}
      {/* SECTION 4 — HOUSE ARCHITECTURE COMPARISON (CORE VS DROPS)         */}
      {/* ================================================================= */}
      <section
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="border-t py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase"
              >
                HOUSE ARCHITECTURE
              </p>
              <h2 className="kx-display mt-2 text-2xl sm:text-3xl">
                KNITX CORE VS. KNITX DROPS
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            <div
              style={{
                backgroundColor: resolvedPalette.bg,
                borderColor: resolvedPalette.border,
              }}
              className="kx-card flex flex-col justify-between border p-5 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={{ color: resolvedPalette.muted }}
                    className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
                  >
                    01 · ESSENTIAL WARDROBE
                  </span>
                  <span
                    style={{
                      backgroundColor: resolvedPalette.ink,
                      color: resolvedPalette.bg,
                    }}
                    className="px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase"
                  >
                    400–460 GSM
                  </span>
                </div>

                <h3 className="kx-display mt-4 text-xl sm:text-2xl">
                  KNITX CORE
                </h3>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-2 text-sm leading-relaxed"
                >
                  Heavyweight hoodies, sweatshirts, and joggers across{" "}
                  {activePalette.length} mineral colors with subtle tonal KNITX
                  branding.
                </p>
                <ul className="mt-4 space-y-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  <li className="flex items-center gap-2">
                    <Layers className="h-3 w-3 shrink-0 opacity-60" />
                    <span>
                      {coreGarments.length} SILHOUETTES · {activePalette.length}{" "}
                      COLORWAYS
                    </span>
                  </li>
                  {bundleDiscountInr > 0 ? (
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-3 w-3 shrink-0 opacity-60" />
                      <span>
                        ₹{bundleDiscountInr} COMPLETE-THE-SET BUNDLE SAVINGS
                      </span>
                    </li>
                  ) : null}
                </ul>
              </div>

              <div
                style={{ borderColor: resolvedPalette.border }}
                className="mt-6 border-t pt-4"
              >
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => scrollToElement("core-studio")}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-opacity hover:opacity-70"
                >
                  <span>RETURN TO CORE STUDIO</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: resolvedPalette.surface,
                borderColor: resolvedPalette.border,
              }}
              className="kx-card flex flex-col justify-between border p-5 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={{ color: resolvedPalette.muted }}
                    className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
                  >
                    02 · COLLECTOR EDITIONS
                  </span>
                  <span
                    className="px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase"
                    style={{
                      backgroundColor: resolvedPalette.ink,
                      color: resolvedPalette.bg,
                    }}
                  >
                    INDEPENDENT SCHEDULE
                  </span>
                </div>

                <h3 className="kx-display mt-4 text-xl sm:text-2xl">
                  KNITX DROPS
                </h3>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-2 text-sm leading-relaxed"
                >
                  Numbered small-batch and one-of-one collector works released on
                  their own independent drop calendar with zero restocks.
                </p>
                <ul className="mt-4 space-y-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3 w-3 shrink-0 opacity-60" />
                    <span>CURATED SMALL-BATCH &amp; ONE-OF-ONE RUNS</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3 w-3 shrink-0 opacity-60" />
                    <span>MANAGED INDEPENDENTLY FROM CORE</span>
                  </li>
                </ul>
              </div>

              <div
                style={{ borderColor: resolvedPalette.border }}
                className="mt-6 border-t pt-4"
              >
                <Link
                  href="/drops"
                  className="inline-flex min-h-[38px] items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-opacity hover:opacity-70"
                >
                  <span>EXPLORE DROPS</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 5 — REFERENCE-1 FULL-BLEED 50/50 DIPTYCH + OBSIDIAN BAR   */}
      {/* ================================================================= */}
      <section className="overflow-x-clip bg-[#0A0A0A] text-[#FFFFFF]">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <Link
            href="/trailer"
            className="group relative min-h-[340px] overflow-hidden border-b border-white/15 md:min-h-[420px] md:border-r md:border-b-0"
          >
            <img
              src={FLAGSHIP_MEDIA.coreNavyRustDuo}
              alt="KNITX House Campaign Film"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/25" />
            <div className="relative z-10 flex h-full flex-col justify-end p-7 sm:p-10">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                A24 / EDITORIAL HOUSE FILM
              </span>
              <h3 className="kx-display mt-2 text-3xl sm:text-4xl">
                WATCH CAMPAIGN STUDIO
              </h3>
              <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                <Play className="h-3.5 w-3.5" />
                <span>OPEN FILM STUDIO →</span>
              </span>
            </div>
          </Link>

          <Link
            href="/drops"
            className="group relative min-h-[340px] overflow-hidden md:min-h-[420px]"
          >
            <img
              src={FLAGSHIP_MEDIA.coreSweatshirtSand}
              alt="KNITX Warm Sand Crewneck Study"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/25" />
            <div className="relative z-10 flex h-full flex-col justify-end p-7 sm:p-10">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                SMALL-BATCH COLLECTOR RUNS
              </span>
              <h3 className="kx-display mt-2 text-3xl sm:text-4xl">
                EXPLORE LIMITED DROPS
              </h3>
              <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                <span>VIEW DROPS SCHEDULE</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-[#0A0A0A] px-4 py-4 sm:px-8">
          <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
            <span
              aria-hidden="true"
              style={{ backgroundColor: accentColor }}
              className="h-2 w-2"
            />
            <span>KNITX CORE &amp; EDITIONS ARCHIVE</span>
          </div>
          <Link
            href="/archive"
            className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white underline underline-offset-4 hover:opacity-75"
          >
            VIEW ARCHIVE →
          </Link>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SLIDE-OVER BOXY FIT & GSM SIZE GUIDE DRAWER                       */}
      {/* ================================================================= */}
      <AnimatePresence>
        {fitGuideOpen ? (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFitGuideOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                backgroundColor: resolvedPalette.bg,
                color: resolvedPalette.ink,
                borderColor: resolvedPalette.border,
              }}
              className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l p-6 sm:p-8"
            >
              <div
                style={{ borderColor: resolvedPalette.border }}
                className="flex items-center justify-between border-b pb-4"
              >
                <div>
                  <span
                    style={{ color: resolvedPalette.muted }}
                    className="font-mono text-[10px] uppercase tracking-[0.2em]"
                  >
                    GARMENT SPECIFICATIONS
                  </span>
                  <h2 className="kx-display mt-1 text-2xl">
                    BOXY FIT &amp; GSM GUIDE
                  </h2>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setFitGuideOpen(false)}
                  aria-label="Close fit guide"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-current/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div
                  style={{
                    backgroundColor: resolvedPalette.surface,
                    borderColor: resolvedPalette.border,
                  }}
                  className="border p-4 font-mono text-[11px] leading-relaxed"
                >
                  <p className="font-bold uppercase tracking-[0.14em]">
                    GSM WEIGHT ARCHITECTURE
                  </p>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-1.5"
                  >
                    Hoodies: 460 GSM heavyweight loop-back terry · Sweatshirts:
                    440 GSM structured fleece · Joggers: 400 GSM straight-leg
                    french terry. Enzyme-washed &amp; pre-shrunk.
                  </p>
                </div>

                <div>
                  <h3 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em]">
                    HOODIES &amp; SWEATSHIRTS (BOXY DROP-SHOULDER)
                  </h3>
                  <div
                    style={{ borderColor: resolvedPalette.border }}
                    className="overflow-x-auto border"
                  >
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr
                          style={{
                            backgroundColor: resolvedPalette.surface,
                            borderColor: resolvedPalette.border,
                          }}
                          className="border-b uppercase"
                        >
                          <th className="px-3 py-2">SIZE</th>
                          <th className="px-3 py-2">CHEST</th>
                          <th className="px-3 py-2">LENGTH</th>
                          <th className="px-3 py-2">SHOULDER</th>
                          <th className="px-3 py-2">SLEEVE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CORE_TOP_MEASUREMENTS.map((row) => (
                          <tr
                            key={row.size}
                            style={{ borderColor: resolvedPalette.border }}
                            className="border-b last:border-b-0"
                          >
                            <td className="px-3 py-2 font-bold">{row.size}</td>
                            <td className="px-3 py-2">{row.chest}</td>
                            <td className="px-3 py-2">{row.length}</td>
                            <td className="px-3 py-2">{row.shoulder}</td>
                            <td className="px-3 py-2">{row.sleeve}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em]">
                    JOGGERS (RELAXED STRAIGHT FIT)
                  </h3>
                  <div
                    style={{ borderColor: resolvedPalette.border }}
                    className="overflow-x-auto border"
                  >
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr
                          style={{
                            backgroundColor: resolvedPalette.surface,
                            borderColor: resolvedPalette.border,
                          }}
                          className="border-b uppercase"
                        >
                          <th className="px-3 py-2">SIZE</th>
                          <th className="px-3 py-2">WAIST</th>
                          <th className="px-3 py-2">HIP</th>
                          <th className="px-3 py-2">RISE</th>
                          <th className="px-3 py-2">INSEAM</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CORE_JOGGER_MEASUREMENTS.map((row) => (
                          <tr
                            key={row.size}
                            style={{ borderColor: resolvedPalette.border }}
                            className="border-b last:border-b-0"
                          >
                            <td className="px-3 py-2 font-bold">{row.size}</td>
                            <td className="px-3 py-2">{row.waist}</td>
                            <td className="px-3 py-2">{row.hip}</td>
                            <td className="px-3 py-2">{row.rise}</td>
                            <td className="px-3 py-2">{row.inseam}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
