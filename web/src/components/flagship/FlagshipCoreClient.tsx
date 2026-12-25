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
  Layers,
  Loader2,
  Lock,
  LogIn,
  Play,
  Ruler,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { useVault } from "@/context/VaultContext";
import OfferGameWidget from "@/components/OfferGameWidget";
import {
  KineticMaskReveal,
  KineticTiltCard,
  MagneticButton,
  ScrollParallaxPlate,
} from "@/components/flagship/KineticMotionPrimitives";
import {
  CORE_COLLECTION_GARMENTS,
  coreGarmentToProduct,
  resolveGarmentOrderMode,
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
  initialGarments?: CoreGarment[];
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
  initialGarments,
}: FlagshipCoreClientProps) {
  void _drop;
  const { config, resolvedPalette } = useStorefrontConfig();
  const { user, setAuthModalOpen } = useAuth();
  const { waitlistPass, isVaultUnlocked, joinWaitlist, addToCart, setCartOpen } =
    useVault();

  const [mounted, setMounted] = useState(false);
  const [activeToneFilter, setActiveToneFilter] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [activeSeasonFilter, setActiveSeasonFilter] = useState<
    "all" | "summer" | "winter" | "forever"
  >("all");
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null
  );
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [fitGuideOpen, setFitGuideOpen] = useState(false);
  const [quickAddedKey, setQuickAddedKey] = useState<string | null>(null);

  // Admin-editable Core garments (falls back to server-fetched initialGarments then starter catalog)
  const coreGarments = useMemo<CoreGarment[]>(() => {
    const custom = (config.coreStore as { garments?: CoreGarment[] })?.garments;
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    if (Array.isArray(initialGarments) && initialGarments.length > 0) {
      return initialGarments;
    }
    return CORE_COLLECTION_GARMENTS;
  }, [config.coreStore, initialGarments]);

  const [selectedSwatches, setSelectedSwatches] = useState<
    Record<string, string>
  >(() => {
    const source =
      Array.isArray(initialGarments) && initialGarments.length > 0
        ? initialGarments
        : CORE_COLLECTION_GARMENTS;
    const initial: Record<string, string> = {};
    for (const garment of source) {
      initial[garment._id] =
        garment.defaultSwatchId || garment.swatches[0]?.id || "";
    }
    return initial;
  });

  useEffect(() => {
    setSelectedSwatches((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const garment of coreGarments) {
        const current = next[garment._id];
        const valid =
          current && garment.swatches.some((swatch) => swatch.id === current);
        if (!valid) {
          next[garment._id] =
            garment.defaultSwatchId || garment.swatches[0]?.id || "";
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [coreGarments]);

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

  // Honor ?collection=<slug>, ?color=<id>, ?category=<cat>, and ?season=<season> deep links
  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyParams = () => {
      const params = new URLSearchParams(window.location.search);
      const colSlug = params.get("collection");
      const colorParam = params.get("color");
      const catParam = params.get("category");
      const seasonParam = params.get("season");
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
      if (catParam && catParam.trim()) {
        setActiveCategory(catParam.trim());
      } else if (params.has("category")) {
        setActiveCategory("ALL");
      }
      if (
        seasonParam === "summer" ||
        seasonParam === "winter" ||
        seasonParam === "forever"
      ) {
        setActiveSeasonFilter(seasonParam);
      } else if (seasonParam === "all") {
        setActiveSeasonFilter("all");
      }
    };

    applyParams();
    const onCustomFilter = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          category?: string;
          season?: "all" | "summer" | "winter" | "forever";
        }>
      ).detail;
      if (!detail) return;
      if (detail.category !== undefined) {
        setActiveCategory(detail.category);
      }
      if (detail.season !== undefined) {
        setActiveSeasonFilter(detail.season);
      }
    };
    window.addEventListener("popstate", applyParams);
    window.addEventListener("knitx:core-filter", onCustomFilter);
    return () => {
      window.removeEventListener("popstate", applyParams);
      window.removeEventListener("knitx:core-filter", onCustomFilter);
    };
  }, [heroCollections, activePalette]);

  useEffect(() => {
    if (mounted && user) {
      setMemberName((prev) => prev || user.displayName || "");
      setMemberEmail((prev) => prev || user.email || "");
    }
  }, [mounted, user]);

  const accentColor =
    resolvedPalette.accent || config.accentColor || "#E11D2E";
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const preorderBadgeText =
    config.coreStore?.preorderBadgeText?.trim() || "PRE-ORDER · FOUNDING BATCH";
  const preorderShipDate = config.coreStore?.preorderShipDate?.trim() || "";
  const preorderBatchCap = Math.max(1, config.coreStore?.preorderBatchCap || 100);
  const preorderClaimedCount = Math.max(
    0,
    config.coreStore?.preorderClaimedCount || 0
  );
  const coreTitle = config.coreStore?.title || config.coreTitle || "KNITX CORE";
  const coreSubtitle =
    config.coreStore?.subtitle ||
    config.coreSubtitle ||
    `Heavyweight ${gsmRangeLabel} hoodies, sweatshirts, and joggers in curated mineral tones with subtle signature KNITX branding.`;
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
    const configured = (config.coreStore?.categories || [])
      .map((cat) => cat.trim())
      .filter(Boolean);

    const sourceCategories =
      configured.length > 0
        ? configured
        : coreGarments
            .map((g) => (g.category || "").trim())
            .filter(Boolean);

    for (const cat of sourceCategories) {
      if (!seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        list.push({ value: cat, label: cat.toUpperCase() });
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
      const matchesSeason =
        activeSeasonFilter === "all" ||
        (garment.season || "winter") === activeSeasonFilter;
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
      return (
        matchesCategory && matchesSeason && matchesTone && matchesCollection
      );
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
  }, [
    coreGarments,
    activeCategory,
    activeSeasonFilter,
    activeToneFilter,
    activeCollection,
    sortBy,
  ]);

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

  const coreLayout = config.siteAccess?.pageLayouts?.core || "editorial_lookbook";

  return (
    <div
      style={{
        backgroundColor: resolvedPalette.bg,
        color: resolvedPalette.ink,
      }}
      className="min-h-screen overflow-x-clip"
    >
      {/* ================================================================= */}
      {/* SECTION 1 — LAYOUT-ADAPTIVE CORE HEADER                           */}
      {/* ================================================================= */}
      {coreLayout === "minimal_grid" ? (
        <section
          data-kx-chapter="01"
          data-kx-chapter-label="Core Header"
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
          }}
          className="border-b pt-24 pb-8 sm:pt-28"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-10">
            <div>
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em]"
              >
                {coreTitle} · {gsmRangeLabel}
              </span>
              <h1 className="mt-1 font-syne text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
                Core Essentials
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span style={{ color: resolvedPalette.muted }}>
                {coreGarments.length} silhouettes · {activePalette.length} tones
              </span>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setFitGuideOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 underline underline-offset-4 hover:opacity-70"
              >
                <Ruler className="h-3 w-3" />
                <span>Fit Guide</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
      <section
        data-kx-chapter="01"
        data-kx-chapter-label="Core Lookbook"
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="flex min-h-[76svh] items-center border-b pt-24 pb-14 sm:pt-28 sm:pb-20"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* LEFT (5 COLS): Mixed Grotesque + Italic Serif Editorial Lead */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div
                  style={{ color: resolvedPalette.muted }}
                  className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-semibold tracking-[0.22em] uppercase"
                >
                  <span>
                    {coreTitle} · {gsmRangeLabel}
                  </span>
                  <span className="opacity-30">/</span>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setFitGuideOpen(true)}
                    style={{ color: resolvedPalette.ink }}
                    className="inline-flex cursor-pointer items-center gap-1.5 underline underline-offset-4 transition-opacity hover:opacity-65"
                  >
                    <Ruler className="h-3 w-3" />
                    <span>FIT GUIDE</span>
                  </button>
                </div>

                <KineticMaskReveal delay={0.05}>
                  <h1 className="mt-5 text-5xl leading-[0.88] tracking-[-0.04em] sm:text-6xl xl:text-[76px]">
                    <span className="block font-syne font-extrabold uppercase">
                      KNITX
                    </span>
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="block font-editorial font-normal italic tracking-[-0.01em]"
                    >
                      Core.
                    </span>
                  </h1>
                </KineticMaskReveal>

                <KineticMaskReveal delay={0.14}>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-5 max-w-md text-sm leading-relaxed sm:text-[15px]"
                  >
                    {coreSubtitle}
                  </p>
                </KineticMaskReveal>

                <div
                  style={{
                    borderColor: resolvedPalette.border,
                    color: resolvedPalette.muted,
                  }}
                  className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4 font-mono text-[10px] uppercase tracking-[0.16em]"
                >
                  <span>{coreGarments.length} SILHOUETTES</span>
                  <span className="opacity-30">·</span>
                  <span>{activePalette.length} MINERAL TONES</span>
                  {bundleDiscountInr > 0 ? (
                    <>
                      <span className="opacity-30">·</span>
                      <span>SETS SAVE ₹{bundleDiscountInr}</span>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  type="button"
                  onClick={() => scrollToElement("core-studio")}
                  variant="dark"
                  cursorLabel="SILHOUETTES"
                >
                  <span>Explore Silhouettes</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={() => scrollToElement("monochrome-set")}
                  variant="outline-dark"
                  cursorLabel="SET BUILDER"
                >
                  <span>
                    {bundleDiscountInr > 0
                      ? `Build a Set · Save ₹${bundleDiscountInr}`
                      : "Build a Set"}
                  </span>
                </MagneticButton>
              </div>
            </div>

            {/* RIGHT (7 COLS): Opposing-Parallax Asymmetric Lookbook Plates */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div
                id="kx-core-hero-collections"
                className="grid grid-cols-1 items-start gap-4 sm:grid-cols-12"
              >
                {uniformCollection ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    data-collection-id={uniformCollection.id}
                    data-cursor="EXPLORE"
                    onClick={() =>
                      handleSelectCollectionCard(uniformCollection.id)
                    }
                    className={cn(
                      "group relative min-h-[360px] cursor-pointer overflow-hidden bg-[#ECEAE4] text-left sm:col-span-7 sm:min-h-[480px]",
                      activeCollectionId === uniformCollection.id
                        ? "ring-2 ring-[#0A0A0A]"
                        : ""
                    )}
                  >
                    <ScrollParallaxPlate
                      className="absolute inset-0 h-full w-full"
                      offsetY={["-8%", "8%"]}
                      scaleRange={[1.14, 1.04]}
                    >
                      <Image
                        src={FLAGSHIP_MEDIA.coreJoggerSet}
                        alt="Core Uniform — Monochrome Heavyweight Set"
                        fill
                        sizes="(max-width: 640px) 100vw, 42vw"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ScrollParallaxPlate>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-end p-6 text-white">
                      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/80">
                        01 · CORE SETS
                      </span>
                      <h2 className="mt-1 font-syne text-xl font-extrabold uppercase sm:text-2xl">
                        {uniformCollection.title}
                      </h2>
                    </div>
                  </button>
                ) : null}

                {hoodiesCollection || sweatshirtsCollection ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    data-collection-id={
                      (hoodiesCollection || sweatshirtsCollection)!.id
                    }
                    data-cursor="EXPLORE"
                    onClick={() =>
                      handleSelectCollectionCard(
                        (hoodiesCollection || sweatshirtsCollection)!.id
                      )
                    }
                    className={cn(
                      "group relative min-h-[310px] cursor-pointer overflow-hidden bg-[#ECEAE4] text-left sm:col-span-5 sm:mt-10 sm:min-h-[430px]",
                      activeCollectionId ===
                        (hoodiesCollection || sweatshirtsCollection)!.id
                        ? "ring-2 ring-[#0A0A0A]"
                        : ""
                    )}
                  >
                    <ScrollParallaxPlate
                      className="absolute inset-0 h-full w-full"
                      offsetY={["8%", "-8%"]}
                      scaleRange={[1.04, 1.14]}
                    >
                      <Image
                        src={FLAGSHIP_MEDIA.coreHoodieObsidian}
                        alt="Core Heavyweight Hoodies & Crewnecks"
                        fill
                        sizes="(max-width: 640px) 100vw, 28vw"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ScrollParallaxPlate>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-end p-6 text-white">
                      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/80">
                        02 · {gsmRangeLabel} FLEECE
                      </span>
                      <h2 className="mt-1 font-syne text-xl font-extrabold uppercase">
                        {(hoodiesCollection || sweatshirtsCollection)!.title}
                      </h2>
                    </div>
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {heroCollections.map((col) => {
                  const selected = activeCollectionId === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleSelectCollectionCard(col.id)}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] transition-all",
                        selected
                          ? "border-[#0A0A0B] bg-[#0A0A0B] text-white"
                          : "border-black/15 bg-white/60 text-[#5C5A54] hover:border-black hover:text-[#0A0A0B]"
                      )}
                    >
                      <span>{col.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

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
                GARMENT-DYED ESSENTIALS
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

          {/* Glassmorphic Sticky Season, Category & Mineral Swatch Filter Bar */}
          <div
            id="kx-core-sticky-filters"
            style={{
              backgroundColor: `color-mix(in srgb, ${resolvedPalette.bg} 94%, transparent)`,
              borderColor: resolvedPalette.border,
            }}
            className="sticky top-[calc(var(--kx-header-offset,60px)+10px)] z-20 mb-10 rounded-xl border px-4 py-3.5 shadow-[0_8px_24px_rgba(10,10,10,0.05)] backdrop-blur-md"
          >
            {/* Season Filter Pills with layoutId Sliding Highlight */}
            <div
              id="kx-core-season-bar"
              style={{ borderColor: resolvedPalette.border }}
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
            >
              <div
                style={{ backgroundColor: resolvedPalette.surface }}
                className="inline-flex flex-wrap items-center gap-1 rounded-full p-1"
              >
                {(
                  [
                    { id: "all", label: "ALL SEASONS" },
                    { id: "summer", label: "SUMMER" },
                    { id: "winter", label: "WINTER" },
                    { id: "forever", label: "FOREVER" },
                  ] as const
                ).map((seasonOption) => {
                  const selected = activeSeasonFilter === seasonOption.id;
                  return (
                    <button
                      key={seasonOption.id}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setActiveSeasonFilter(seasonOption.id)}
                      style={
                        selected
                          ? { color: resolvedPalette.bg }
                          : { color: resolvedPalette.muted }
                      }
                      className="relative h-8 cursor-pointer rounded-full px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors hover:opacity-85"
                    >
                      {selected ? (
                        <motion.span
                          layoutId="kx-core-season-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          style={{ backgroundColor: resolvedPalette.ink }}
                          className="absolute inset-0 rounded-full"
                        />
                      ) : null}
                      <span className="relative z-10">{seasonOption.label}</span>
                    </button>
                  );
                })}
              </div>

              {config.coreStore?.orderMode === "preorder" ? (
                <div className="inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: accentColor }}
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span>{preorderBadgeText}</span>
                  {preorderShipDate ? (
                    <span className="text-[#5C5A54]">
                      · SHIPS {preorderShipDate}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Category Tabs (with layoutId underline) + Palette / Sort */}
            <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="no-scrollbar flex flex-nowrap items-center gap-5 overflow-x-auto sm:flex-wrap sm:overflow-visible">
                {categoryTabs.map((tab) => {
                  const isSelected = activeCategory === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setActiveCategory(tab.value)}
                      className={cn(
                        "relative inline-flex min-h-[34px] shrink-0 cursor-pointer items-center whitespace-nowrap px-0.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors sm:text-[11px]",
                        isSelected
                          ? "text-[#0A0A0B]"
                          : "text-[#666666] hover:text-[#0A0A0B]"
                      )}
                    >
                      <span>{tab.label}</span>
                      {isSelected ? (
                        <motion.span
                          layoutId="kx-core-cat-underline"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                          }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0A0A0B]"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Right: Color Select, Sort Select, Item Count, Clear */}
              <div
                id="kx-core-palette-bar"
                className="flex flex-wrap items-center gap-2.5 sm:gap-3"
              >
              <select
                suppressHydrationWarning
                aria-label="Filter Core silhouettes by color"
                value={activeToneFilter}
                onChange={(e) => handleSelectGlobalTone(e.target.value)}
                style={{
                  backgroundColor: resolvedPalette.surface,
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.ink,
                }}
                className="h-9 border px-3 font-mono text-[10px] uppercase tracking-[0.12em]"
              >
                <option value="all">COLOR: ALL COLORS</option>
                {activePalette.map((tone) => (
                  <option key={tone.id} value={tone.id} data-color-id={tone.id}>
                    {tone.name.toUpperCase()}
                  </option>
                ))}
              </select>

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

              <span
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] uppercase tracking-[0.16em] whitespace-nowrap"
              >
                {filteredGarments.length} items
              </span>

              {activeCategory !== "ALL" ||
              activeSeasonFilter !== "all" ||
              activeToneFilter !== "all" ||
              activeCollectionId !== null ? (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setActiveCategory("ALL");
                    setActiveSeasonFilter("all");
                    handleSelectGlobalTone("all");
                    setActiveCollectionId(null);
                  }}
                  style={{ color: resolvedPalette.ink }}
                  className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4 hover:opacity-75"
                >
                  Clear
                </button>
              ) : null}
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
                  setActiveSeasonFilter("all");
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
                "grid grid-cols-1 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12",
                coreLayout === "minimal_grid"
                  ? "sm:grid-cols-2 lg:grid-cols-4"
                  : coreLayout === "split_showcase"
                    ? "lg:grid-cols-2"
                    : "sm:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {filteredGarments.map((garment) => {
                const activeSwatch = getActiveSwatchForGarment(
                  garment,
                  selectedSwatches
                );
                const productHref = `/core/${garment._id}?color=${activeSwatch.id}`;
                const canOpenCorePage =
                  effectiveAccessMode === "open" || (mounted && hasCoreAccess);
                const itemOrderMode = resolveGarmentOrderMode(
                  garment,
                  config.coreStore
                );
                const batchProgressPct = Math.min(
                  100,
                  Math.round((preorderClaimedCount / preorderBatchCap) * 100)
                );

                const imageFrameContent = (
                  <>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${garment._id}-${activeSwatch.id}`}
                        initial={{ opacity: 0.25, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.2 }}
                        transition={{
                          duration: 0.34,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0 h-full w-full"
                      >
                        <Image
                          src={activeSwatch.imageUrl}
                          alt={`${garment.title} — ${activeSwatch.name}`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-center transition-all duration-700 group-hover:scale-[1.04]"
                        />
                      </motion.div>
                    </AnimatePresence>

                    <div
                      style={{
                        backgroundColor: resolvedPalette.bg,
                        color: resolvedPalette.ink,
                      }}
                      className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase"
                    >
                      {garment.gsmWeight}
                    </div>

                    {!canOpenCorePage ? (
                      <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#0A0A0A] uppercase">
                        <Lock className="h-2.5 w-2.5" />
                        <span>PREVIEW</span>
                      </div>
                    ) : itemOrderMode === "preorder" ? (
                      <div
                        style={{
                          backgroundColor: accentColor,
                          color: "#FFFFFF",
                        }}
                        className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.14em] uppercase"
                      >
                        PRE-ORDER
                      </div>
                    ) : itemOrderMode === "sold_out" ? (
                      <div className="pointer-events-none absolute top-3 left-3 z-10 bg-[#18181B] px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-white uppercase">
                        ALLOCATED
                      </div>
                    ) : null}
                  </>
                );

                return (
                  <article
                    key={garment._id}
                    className="group flex flex-col"
                  >
                    <KineticTiltCard
                      maxTilt={5}
                      sheenOpacity={0.14}
                      dataCursor="VIEW"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECEAE4]">
                        {canOpenCorePage ? (
                          <Link
                            href={productHref}
                            aria-label={`View ${garment.title} in ${activeSwatch.name}`}
                            className="relative block h-full w-full focus:outline-none focus-visible:ring-2"
                          >
                            {imageFrameContent}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => scrollToElement("core-access")}
                            aria-label={`${garment.title} — access required`}
                            className="relative block h-full w-full cursor-pointer text-left focus:outline-none"
                          >
                            {imageFrameContent}
                          </button>
                        )}

                        {/* Gliding Hover Quick-Add Size Bar */}
                        <div
                          data-cursor="ADD"
                          className="absolute inset-x-0 bottom-0 z-30 translate-y-2 bg-gradient-to-t from-black/82 via-black/48 to-transparent px-3 pt-10 pb-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100"
                        >
                          <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
                            <span>
                              {itemOrderMode === "sold_out"
                                ? "ALLOCATED"
                                : "QUICK ADD"}
                            </span>
                            <span>{activeSwatch.name}</span>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {garment.sizes.slice(0, 4).map((size) => {
                              const isJustAdded =
                                quickAddedKey === `${garment._id}:${size}`;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  suppressHydrationWarning
                                  disabled={itemOrderMode === "sold_out"}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleQuickAddSize(
                                      garment,
                                      activeSwatch,
                                      size
                                    );
                                  }}
                                  className={cn(
                                    "h-8 cursor-pointer font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-colors disabled:opacity-45",
                                    isJustAdded
                                      ? "bg-[#C9A96E] text-[#0A0A0B]"
                                      : "bg-white/95 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white"
                                  )}
                                >
                                  {isJustAdded ? "✓" : size}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </KineticTiltCard>

                    <div className="mt-3.5 flex flex-1 flex-col justify-between">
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

                      {itemOrderMode === "preorder" ? (
                        <div
                          style={{ borderColor: resolvedPalette.border }}
                          className="mt-3 border-t pt-2.5"
                        >
                          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em]">
                            <span className="font-bold">
                              PRE-ORDER NOW · {preorderClaimedCount}/{preorderBatchCap}
                            </span>
                            {preorderShipDate ? (
                              <span style={{ color: resolvedPalette.muted }}>
                                SHIPS {preorderShipDate}
                              </span>
                            ) : null}
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden bg-black/10">
                            <div
                              style={{
                                width: `${batchProgressPct}%`,
                                backgroundColor: accentColor,
                              }}
                              className="h-full transition-all"
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3 — WARM TRAVERTINE MONOCHROME SET STUDIO                 */}
      {/* ================================================================= */}
      {config.coreStore?.setBuilderEnabled !== false &&
      selectedSetTop &&
      selectedSetBottom ? (
        <section
          id="monochrome-set"
          data-kx-chapter="03"
          data-kx-chapter-label="Set Studio"
          style={{
            backgroundColor: "#EFECE6",
            borderColor: resolvedPalette.border,
            color: "#0A0A0B",
          }}
          className="scroll-mt-24 border-t py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="kx-card grid grid-cols-1 overflow-hidden border border-black/10 bg-[#FAF9F7] shadow-[0_20px_54px_rgba(10,10,10,0.06)] lg:grid-cols-12">
              {/* Left (5 cols): Full-Height Parallax Photography + Frosted Dye-Lot Chip */}
              <div className="relative min-h-[340px] overflow-hidden bg-black/5 lg:col-span-5 lg:min-h-[520px]">
                <ScrollParallaxPlate
                  className="absolute inset-0 h-full w-full"
                  offsetY={["-6%", "6%"]}
                  scaleRange={[1.1, 1.02]}
                >
                  <img
                    src={FLAGSHIP_MEDIA.coreJoggerSet}
                    alt="Build your KNITX Core monochrome set"
                    className="h-full w-full object-cover object-center"
                  />
                </ScrollParallaxPlate>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 z-10 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 bg-white/92 px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A] backdrop-blur-md">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{
                        backgroundColor: selectedSetColor?.hex || "#161618",
                      }}
                    />
                    <span>
                      MATCHED DYE-LOT ·{" "}
                      {selectedSetColor?.name.toUpperCase() || "CORE"}
                    </span>
                  </div>
                  {bundleDiscountInr > 0 ? (
                    <div
                      style={{
                        backgroundColor: resolvedPalette.ink,
                        color: resolvedPalette.bg,
                      }}
                      className="px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em]"
                    >
                      SAVE {formatInr(bundleDiscountInr)}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Right (7 cols): Sunlit Gallery Pairing Configurator */}
              <div className="flex flex-col justify-between space-y-6 p-6 sm:p-8 lg:col-span-7 lg:p-10">
                <div
                  style={{ borderColor: resolvedPalette.border }}
                  className="flex flex-wrap items-end justify-between gap-3 border-b pb-5"
                >
                  <div>
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                    >
                      {config.coreStore?.setBuilderSubtitle ||
                        "COMPLETE-THE-SET STUDIO · CORE PAIRING"}
                    </span>
                    <h2 className="kx-display mt-1.5 text-2xl sm:text-4xl">
                      {config.coreStore?.setBuilderTitle ||
                        "BUILD YOUR MONOCHROME SET"}
                    </h2>
                  </div>
                  <div className="text-right font-mono">
                    {bundleDiscountInr > 0 ? (
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="block text-[10px] line-through tabular-nums"
                      >
                        {formatInr(setGrossInr)}
                      </span>
                    ) : null}
                    <span className="text-2xl font-bold tabular-nums">
                      {formatInr(setNetInr)}
                    </span>
                  </div>
                </div>

                {/* 01 Top & 02 Bottom Selectors */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      style={{ color: resolvedPalette.muted }}
                      className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    >
                      01 · SELECT TOP
                    </label>
                    <select
                      suppressHydrationWarning
                      value={selectedSetTop._id}
                      onChange={(e) => setSetTopId(e.target.value)}
                      style={{
                        backgroundColor: resolvedPalette.surface,
                        borderColor: resolvedPalette.border,
                        color: resolvedPalette.ink,
                      }}
                      className="h-10 w-full border px-3 font-mono text-xs"
                    >
                      {topGarments.map((g) => (
                        <option key={g._id} value={g._id}>
                          {g.title} ({g.gsmWeight}) — {formatInr(g.priceInr)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{ color: resolvedPalette.muted }}
                      className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    >
                      02 · SELECT BOTTOM
                    </label>
                    <select
                      suppressHydrationWarning
                      value={selectedSetBottom._id}
                      onChange={(e) => setSetBottomId(e.target.value)}
                      style={{
                        backgroundColor: resolvedPalette.surface,
                        borderColor: resolvedPalette.border,
                        color: resolvedPalette.ink,
                      }}
                      className="h-10 w-full border px-3 font-mono text-xs"
                    >
                      {bottomGarments.map((g) => (
                        <option key={g._id} value={g._id}>
                          {g.title} ({g.gsmWeight}) — {formatInr(g.priceInr)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 03 Full-Width Single-Line Mineral Tone Row */}
                <div
                  style={{ borderColor: resolvedPalette.border }}
                  className="space-y-2.5 border-y py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="font-semibold"
                    >
                      03 · MINERAL TONE
                    </span>
                    <span className="font-bold">
                      {selectedSetColor?.name.toUpperCase()} ·{" "}
                      {selectedSetColor?.hex}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 py-1">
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
                          style={{
                            backgroundColor: tone.hex,
                            borderColor:
                              tone.borderHex || "rgba(0,0,0,0.2)",
                          }}
                          className={cn(
                            "h-8 w-8 shrink-0 cursor-pointer rounded-full border transition-transform hover:scale-105",
                            active
                              ? "scale-105 ring-2 ring-current ring-offset-2"
                              : ""
                          )}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 04 & 05 Tactile Size Button Strips */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    >
                      04 · TOP SIZE
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {selectedSetTop.sizes.map((sz) => {
                        const active = setTopSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            suppressHydrationWarning
                            onClick={() => setSetTopSize(sz)}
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
                            className="h-9 cursor-pointer border font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors"
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    >
                      05 · BOTTOM SIZE
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {selectedSetBottom.sizes.map((sz) => {
                        const active = setBottomSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            suppressHydrationWarning
                            onClick={() => setSetBottomSize(sz)}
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
                            className="h-9 cursor-pointer border font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors"
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Primary CTA + Spec Caption */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={handleAddFullSetToBag}
                      style={{
                        backgroundColor: resolvedPalette.ink,
                        color: resolvedPalette.bg,
                      }}
                      className="kx-btn-primary inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 px-7 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85"
                    >
                      <span>
                        ADD FULL SET TO BAG — {formatInr(setNetInr)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {setNotice ? (
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                        {setNotice}
                      </span>
                    ) : null}
                  </div>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    Enzyme-washed 100% combed cotton French terry · Cut to order
                    in India
                  </p>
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
                    {gsmRangeLabel}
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
