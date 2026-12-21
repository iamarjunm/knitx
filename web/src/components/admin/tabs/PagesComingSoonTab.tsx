"use client";

import React from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Globe,
  LayoutTemplate,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_HOME_SECTIONS,
  DEFAULT_SUB_BRANDS_CONFIG,
  HOME_SECTION_CATALOG,
  MANAGED_PAGE_KEYS,
  PRODUCT_CARD_DESIGNS,
  reorderOrderedItems,
  type ComingSoonGate,
  type CoreSubBrandConfig,
  type GateStatus,
  type HomeSectionItem,
  type HomeSectionType,
  type ManagedPageKey,
  type PriveSubBrandConfig,
  type ProductCardDesign,
  type SiteAccessConfig,
  type StorefrontConfig,
  type SubBrandThemeTokens,
  type SubBrandsConfig,
} from "@/lib/core-catalog";

interface PagesComingSoonTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
  onSaveNow?: () => void;
  saving?: boolean;
  draftDirty?: boolean;
  lastSavedInfo?: {
    via: "sanity_disk" | "disk" | "error";
    studioError?: string;
    timestamp: number;
  } | null;
}

const GATE_BG_PRESETS = [
  { label: "Editorial Light Hero", url: "/images/hero-editorial-light.jpg" },
  { label: "Privé Shadow Runway", url: "/images/v13-drops-shadow-runway.jpg" },
  { label: "Archive Bomber Studio", url: "/images/v12-drop-bomber-studio.jpg" },
  { label: "Core Obsidian Hoodie", url: "/images/v13-core-hoodie-obsidian.jpg" },
  { label: "Sunlit Atelier", url: "/images/v12-atelier-sunlit.jpg" },
] as const;

const GATE_STATUS_OPTIONS: Array<{ value: GateStatus; label: string }> = [
  { value: "live", label: "Live" },
  { value: "coming_soon_undated", label: "Coming Soon (Undated)" },
  { value: "coming_soon_dated", label: "Coming Soon (Dated Countdown)" },
  { value: "hidden", label: "Hidden" },
];

const INTERACTIVE_SECTION_TYPES = new Set<HomeSectionType>([
  "edition_vault_ticker",
  "kinetic_runway_deck",
  "atelier_dissection",
  "craft_before_after",
  "live_fabric_loom",
  "offer_game",
]);

function futureIsoDays(days: number): string {
  return new Date(Date.now() + days * 86400 * 1000).toISOString();
}

function renderCardDesignPreview(design: ProductCardDesign) {
  if (design === "editorial_poster") {
    return (
      <div className="relative h-20 w-full overflow-hidden bg-[#18181B]">
        <div className="absolute top-1.5 left-1.5 h-1.5 w-6 bg-white/80" />
        <div className="absolute inset-x-0 bottom-0 space-y-1 bg-gradient-to-t from-black/90 to-transparent p-1.5">
          <div className="h-1.5 w-14 bg-white" />
          <div className="h-1 w-9 bg-white/60" />
        </div>
      </div>
    );
  }
  if (design === "atelier_spec") {
    return (
      <div className="flex h-20 w-full flex-col justify-between border border-[#D4D4D8] bg-white p-1.5">
        <div className="flex justify-between border-b border-[#E5E5E7] pb-1">
          <span className="h-1 w-6 bg-[#0A0A0A]/40" />
          <span className="h-1 w-4 bg-[#0A0A0A]/40" />
        </div>
        <div className="my-1 flex-1 bg-[#F4F4F5]" />
        <div className="flex justify-between border-t border-[#E5E5E7] pt-1">
          <span className="h-1.5 w-9 bg-[#0A0A0A]" />
          <span className="h-1.5 w-5 bg-[#0A0A0A]/60" />
        </div>
      </div>
    );
  }
  if (design === "split_monolith") {
    return (
      <div className="flex h-20 w-full flex-col overflow-hidden bg-[#0A0A0A]">
        <div className="flex-1 bg-[#E4E4E7]" />
        <div className="space-y-1 bg-[#0A0A0A] p-1.5">
          <div className="h-1.5 w-12 bg-white" />
          <div className="h-1 w-7 bg-white/50" />
        </div>
      </div>
    );
  }
  if (design === "floating_lookbook") {
    return (
      <div className="flex h-20 w-full flex-col items-center justify-between bg-white p-1">
        <div className="h-11 w-full bg-[#F4F4F5]" />
        <div className="flex flex-col items-center gap-1 pb-0.5">
          <span className="h-1 w-10 bg-[#0A0A0A]" />
          <span className="h-[1px] w-4 bg-[#D4D4D8]" />
          <span className="h-1 w-6 bg-[#666666]" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-20 w-full flex-col justify-between bg-white">
      <div className="relative h-14 w-full bg-[#F4F4F5]">
        <span className="absolute top-1.5 left-1.5 h-1.5 w-5 bg-[#0A0A0A]" />
      </div>
      <div className="space-y-1 pt-1">
        <div className="h-1.5 w-14 bg-[#0A0A0A]" />
        <div className="h-1 w-8 bg-[#666666]" />
      </div>
    </div>
  );
}

export default function PagesComingSoonTab({
  draft,
  patchDraft,
  onSaveNow,
  saving = false,
  draftDirty = false,
  lastSavedInfo = null,
}: PagesComingSoonTabProps) {
  const { siteAccess } = draft;
  const subBrands: SubBrandsConfig = draft.subBrands || DEFAULT_SUB_BRANDS_CONFIG;

  const homeSections = Array.isArray(siteAccess.homeSections)
    ? siteAccess.homeSections
    : DEFAULT_HOME_SECTIONS;

  const currentCardDesign: ProductCardDesign =
    siteAccess.productCardDesign || "gallery_frameless";

  const updateSiteAccess = (patch: Partial<SiteAccessConfig>) => {
    patchDraft("siteAccess", { ...siteAccess, ...patch });
  };

  const updateSiteGate = (patch: Partial<ComingSoonGate>) => {
    updateSiteAccess({ siteGate: { ...siteAccess.siteGate, ...patch } });
  };

  const updatePageGate = (
    key: ManagedPageKey,
    patch: Partial<ComingSoonGate>
  ) => {
    updateSiteAccess({
      pages: {
        ...siteAccess.pages,
        [key]: {
          ...siteAccess.pages[key],
          ...patch,
        },
      },
    });
    if (key === "prive") {
      const privePatch: Partial<PriveSubBrandConfig> = {};
      if (patch.status !== undefined) privePatch.status = patch.status;
      if (patch.launchDate !== undefined) privePatch.launchDate = patch.launchDate;
      if (patch.showTrailerButton !== undefined) {
        privePatch.trailerEnabled = patch.showTrailerButton;
      }
      if (patch.backgroundImage !== undefined) {
        privePatch.backgroundImage = patch.backgroundImage;
      }
      if (patch.eyebrow !== undefined) privePatch.eyebrow = patch.eyebrow;
      if (Object.keys(privePatch).length > 0) {
        patchDraft("subBrands", {
          ...subBrands,
          prive: { ...subBrands.prive, ...privePatch },
        });
      }
    }
  };

  const updateCoreSubBrand = (patch: Partial<CoreSubBrandConfig>) => {
    patchDraft("subBrands", {
      ...subBrands,
      core: { ...subBrands.core, ...patch },
    });
    if (patch.enabled !== undefined) {
      patchDraft("coreEnabled", patch.enabled);
    }
  };

  const updatePriveSubBrand = (patch: Partial<PriveSubBrandConfig>) => {
    patchDraft("subBrands", {
      ...subBrands,
      prive: { ...subBrands.prive, ...patch },
    });
    if (
      patch.status !== undefined ||
      patch.launchDate !== undefined ||
      patch.trailerEnabled !== undefined ||
      patch.backgroundImage !== undefined ||
      patch.eyebrow !== undefined
    ) {
      const nextPages = {
        ...siteAccess.pages,
        prive: {
          ...siteAccess.pages.prive,
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.launchDate !== undefined
            ? { launchDate: patch.launchDate }
            : {}),
          ...(patch.trailerEnabled !== undefined
            ? { showTrailerButton: patch.trailerEnabled }
            : {}),
          ...(patch.backgroundImage !== undefined
            ? { backgroundImage: patch.backgroundImage }
            : {}),
          ...(patch.eyebrow !== undefined ? { eyebrow: patch.eyebrow } : {}),
        },
      };

      if (patch.status === "live") {
        for (const subKey of ["drops", "archive", "vote", "submit"] as const) {
          nextPages[subKey] = {
            ...nextPages[subKey],
            status: "live",
            navBadge:
              nextPages[subKey].navBadge?.trim().toUpperCase() === "SOON"
                ? ""
                : nextPages[subKey].navBadge,
          };
        }
      }

      updateSiteAccess({ pages: nextPages });
    }
  };

  const updatePrivePalette = (patch: Partial<SubBrandThemeTokens>) => {
    updatePriveSubBrand({
      palette: {
        ...subBrands.prive.palette,
        ...patch,
      },
    });
  };

  const moveNavKey = (key: ManagedPageKey, direction: -1 | 1) => {
    const list = [...siteAccess.navOrder];
    const idx = list.indexOf(key);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateSiteAccess({ navOrder: list });
  };

  const setHomeSections = (next: HomeSectionItem[]) => {
    const reindexed = next.map((item, idx) => ({ ...item, order: idx }));
    updateSiteAccess({ homeSections: reindexed });
  };

  const handleMoveHomeSection = (id: string, direction: -1 | 1) => {
    const reordered = reorderOrderedItems(homeSections, id, direction);
    setHomeSections(reordered);
  };

  const handleToggleHomeSection = (id: string) => {
    setHomeSections(
      homeSections.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  const handleRemoveHomeSection = (id: string) => {
    setHomeSections(homeSections.filter((item) => item.id !== id));
  };

  const handleUpdateHomeSection = (
    id: string,
    patch: Partial<HomeSectionItem>
  ) => {
    setHomeSections(
      homeSections.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    );
  };

  const handleAddHomeSection = (type: HomeSectionType) => {
    const meta = HOME_SECTION_CATALOG.find((entry) => entry.type === type);
    if (!meta) return;
    if (!meta.repeatable && homeSections.some((s) => s.type === type)) {
      return;
    }
    const id =
      type === "editorial_banner"
        ? `editorial-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        : `home-${type.replace(/_/g, "-")}`;
    const newItem: HomeSectionItem = {
      id,
      type,
      label: meta.defaultLabel,
      enabled: true,
      order: homeSections.length,
      ...(type === "editorial_banner"
        ? {
            customTitle: "NEW EDITORIAL CHAPTER",
            customSubtitle:
              "Cut to order in small batches from custom-milled cotton.",
            customCtaLabel: "EXPLORE CORE",
            customCtaHref: "/core",
          }
        : type === "founder_quote"
          ? {
              customTitle: "WEIGHT YOU FEEL BEFORE YOU READ THE LABEL.",
              customSubtitle:
                "Heavyweight combed Indian terry and strictly numbered editions — cut only when claimed.",
            }
          : type === "manifesto_ticker"
            ? {
                customTitle:
                  "CRAFTED IN INDIA · 400–460 GSM HEAVYWEIGHT · ZERO DEADSTOCK · CURATED COLORWAYS · NUMBERED EDITIONS",
              }
            : type === "drops_coming_soon"
              ? {
                  customTitle: "MONSOON CONCRETE",
                  customSubtitle:
                    "Limited small-batch and one-of-one experimental capsules remain sealed until the release window opens.",
                  customCtaLabel: "VIEW DROP STATUS",
                  customCtaHref: "/drops",
                }
              : type === "split_campaign_feature"
                ? {
                    customTitle: "ARCHITECTURAL WEIGHT FOR EVERYDAY ROTATION",
                    customSubtitle:
                      "Milled in heavyweight 400–460 GSM combed French terry, garment-dyed in small batches, and finished with subtle woven branding.",
                    customCtaLabel: "EXPLORE CORE",
                    customCtaHref: "/core",
                  }
                : {}),
    };
    setHomeSections([...homeSections, newItem]);
  };

  const handleResetHomeSections = () => {
    setHomeSections(
      DEFAULT_HOME_SECTIONS.map((item, idx) => ({ ...item, order: idx }))
    );
  };

  const enabledCount = homeSections.filter((s) => s.enabled).length;
  const hiddenCount = Math.max(0, homeSections.length - enabledCount);

  const missingBuiltinCatalog = HOME_SECTION_CATALOG.filter(
    (entry) =>
      !entry.repeatable && !homeSections.some((s) => s.type === entry.type)
  );

  return (
    <div id="kx-admin-pages-tab" className="space-y-6">
      {/* 0. Site-Wide Coming Soon Gate */}
      <section
        id="kx-admin-site-coming-soon"
        className={`space-y-5 rounded-[3px] border border-[#E5E5E7] border-t-2 bg-[#FFFFFF] p-6 ${
          siteAccess.siteWideComingSoon
            ? "border-t-[#E11D2E]"
            : "border-t-[#0A0A0A]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                WHOLE-SITE COMING SOON GATE
              </h2>
              <p className="text-[12px] text-[#666666]">
                Locks all storefront routes behind the full-screen Two Houses showcase gate (/admin &amp; /studio always bypass).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() =>
                updateSiteAccess({
                  siteWideComingSoon: !siteAccess.siteWideComingSoon,
                })
              }
              className={`h-9 cursor-pointer rounded-[2px] border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
                siteAccess.siteWideComingSoon
                  ? "border-[#E11D2E] bg-[#E11D2E] text-white"
                  : "border-[#0A0A0A] bg-[#0A0A0A] text-white hover:opacity-85"
              }`}
            >
              {siteAccess.siteWideComingSoon
                ? "WHOLE-SITE COMING SOON ACTIVE"
                : "ENABLE WHOLE-SITE COMING SOON"}
            </button>
            {onSaveNow ? (
              <button
                type="button"
                suppressHydrationWarning
                disabled={saving}
                onClick={onSaveNow}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#000000] hover:border-[#000000] disabled:opacity-50"
              >
                <span>{saving ? "SAVING..." : "SAVE SITE GATE"}</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              GATE MODE
            </label>
            <select
              suppressHydrationWarning
              value={siteAccess.siteGate.status}
              onChange={(e) =>
                updateSiteGate({ status: e.target.value as GateStatus })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            >
              {GATE_STATUS_OPTIONS.filter((o) => o.value !== "hidden").map(
                (o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                )
              )}
            </select>
          </div>

          {siteAccess.siteGate.status === "coming_soon_dated" ? (
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                OPENING DATE (ISO / DATETIME)
              </label>
              <input
                type="text"
                suppressHydrationWarning
                value={siteAccess.siteGate.launchDate || ""}
                onChange={(e) =>
                  updateSiteGate({ launchDate: e.target.value })
                }
                placeholder="2026-12-25T14:30:00.000Z"
                className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => updateSiteGate({ launchDate: "" })}
                  className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                >
                  Clear Date
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateSiteGate({ launchDate: futureIsoDays(3) })
                  }
                  className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                >
                  +3 Days
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateSiteGate({ launchDate: futureIsoDays(7) })
                  }
                  className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                >
                  +7 Days
                </button>
              </div>
            </div>
          ) : null}

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              HEADLINE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={siteAccess.siteGate.headline}
              onChange={(e) => updateSiteGate({ headline: e.target.value })}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-syne text-[12px] font-bold uppercase"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              SUBLINE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={siteAccess.siteGate.subline}
              onChange={(e) => updateSiteGate({ subline: e.target.value })}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 text-[12px]"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              FULL-SCREEN BACKGROUND IMAGE
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                suppressHydrationWarning
                value={
                  GATE_BG_PRESETS.some(
                    (p) => p.url === siteAccess.siteGate.backgroundImage
                  )
                    ? siteAccess.siteGate.backgroundImage
                    : ""
                }
                onChange={(e) => {
                  if (e.target.value) {
                    updateSiteGate({ backgroundImage: e.target.value });
                  }
                }}
                className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[11px]"
              >
                <option value="">Preset Image...</option>
                {GATE_BG_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                suppressHydrationWarning
                value={siteAccess.siteGate.backgroundImage || ""}
                onChange={(e) =>
                  updateSiteGate({ backgroundImage: e.target.value })
                }
                placeholder="/images/hero-editorial-light.jpg"
                className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() =>
                updateSiteGate({
                  showTrailerButton:
                    siteAccess.siteGate.showTrailerButton === false,
                })
              }
              className={`h-10 w-full cursor-pointer rounded-[2px] border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
                siteAccess.siteGate.showTrailerButton !== false
                  ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                  : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
              }`}
            >
              EMBEDDED TRAILER MODAL:{" "}
              {siteAccess.siteGate.showTrailerButton !== false ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </section>

      {/* 1. Two-House Sub-Brands Switchboard (KNITX CORE vs KNITX PRIVÉ) */}
      <section
        id="kx-admin-subbrands"
        className="space-y-5 rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                TWO-HOUSE SUB-BRANDS: KNITX CORE &amp; KNITX PRIVÉ
              </h2>
              <p className="text-[12px] text-[#666666]">
                Configure everyday KNITX Core essentials independently from the ultra-luxury KNITX Privé drop house.
              </p>
            </div>
          </div>

          {onSaveNow ? (
            <button
              type="button"
              suppressHydrationWarning
              disabled={saving}
              onClick={onSaveNow}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#0A0A0A] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:opacity-85 disabled:opacity-50"
            >
              <span>{saving ? "SAVING..." : "SAVE SUB-BRANDS"}</span>
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* KNITX CORE Card */}
          <div className="space-y-4 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E7] pb-3">
              <div>
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#666666]">
                  EVERYDAY ESSENTIALS
                </span>
                <h3 className="font-syne text-[15px] font-extrabold uppercase">
                  {subBrands.core.name || "KNITX CORE"}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateCoreSubBrand({ enabled: !subBrands.core.enabled })
                  }
                  className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-bold uppercase ${
                    subBrands.core.enabled
                      ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                      : "border-[#E5E5E7] bg-white text-[#666666]"
                  }`}
                >
                  {subBrands.core.enabled ? "CORE ON" : "CORE OFF"}
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updateCoreSubBrand({ showInNav: !subBrands.core.showInNav })
                  }
                  className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                    subBrands.core.showInNav
                      ? "border-[#0A0A0A] bg-white text-[#0A0A0A]"
                      : "border-[#E5E5E7] bg-white text-[#666666]"
                  }`}
                >
                  NAV: {subBrands.core.showInNav ? "SHOWN" : "HIDDEN"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  CORE ROUTE STATUS
                </label>
                <select
                  suppressHydrationWarning
                  value={siteAccess.pages.core.status}
                  onChange={(e) =>
                    updatePageGate("core", {
                      status: e.target.value as GateStatus,
                    })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                >
                  {GATE_STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  EMBEDDED TRAILER BUTTON
                </label>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updatePageGate("core", {
                      showTrailerButton:
                        siteAccess.pages.core.showTrailerButton === false,
                    })
                  }
                  className={`h-9 w-full cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-bold uppercase ${
                    siteAccess.pages.core.showTrailerButton !== false
                      ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                      : "border-[#E5E5E7] bg-white text-[#666666]"
                  }`}
                >
                  TRAILER MODAL:{" "}
                  {siteAccess.pages.core.showTrailerButton !== false
                    ? "ON"
                    : "OFF"}
                </button>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  NAV LINK LABEL
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.core.navLabel}
                  onChange={(e) =>
                    updateCoreSubBrand({ navLabel: e.target.value })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  SUB-BRAND NAME
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.core.name}
                  onChange={(e) => updateCoreSubBrand({ name: e.target.value })}
                  className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-syne text-[12px] font-bold uppercase"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  TAGLINE
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.core.tagline}
                  onChange={(e) =>
                    updateCoreSubBrand({ tagline: e.target.value })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                  CORE GATE BACKGROUND IMAGE
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    suppressHydrationWarning
                    value={
                      GATE_BG_PRESETS.some(
                        (p) => p.url === siteAccess.pages.core.backgroundImage
                      )
                        ? siteAccess.pages.core.backgroundImage
                        : ""
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        updatePageGate("core", {
                          backgroundImage: e.target.value,
                        });
                      }
                    }}
                    className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                  >
                    <option value="">Choose Studio Image Preset...</option>
                    {GATE_BG_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={siteAccess.pages.core.backgroundImage || ""}
                    onChange={(e) =>
                      updatePageGate("core", { backgroundImage: e.target.value })
                    }
                    placeholder="/images/v13-core-hoodie-obsidian.jpg"
                    className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                  />
                </div>
              </div>

              {siteAccess.pages.core.status === "coming_soon_dated" ? (
                <div className="sm:col-span-2 space-y-2">
                  <label className="block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                    CORE OPENING DATE (ISO)
                  </label>
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={siteAccess.pages.core.launchDate || ""}
                    onChange={(e) =>
                      updatePageGate("core", { launchDate: e.target.value })
                    }
                    placeholder="2026-12-30T14:30:00.000Z"
                    className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => updatePageGate("core", { launchDate: "" })}
                      className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                    >
                      Clear Date
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        updatePageGate("core", { launchDate: futureIsoDays(3) })
                      }
                      className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                    >
                      +3 Days
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        updatePageGate("core", { launchDate: futureIsoDays(7) })
                      }
                      className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                    >
                      +7 Days
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* KNITX PRIVÉ Card */}
          <div className="space-y-4 rounded-[2px] border border-[#262320] bg-[#070709] p-5 text-[#F5F0E8]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262320] pb-3">
              <div>
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#C9A96E]">
                  HAUTE LUXURY &amp; EXCLUSIVE DROPS
                </span>
                <h3 className="font-editorial text-xl italic">
                  {subBrands.prive.name || "KNITX PRIVÉ"}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updatePriveSubBrand({ enabled: !subBrands.prive.enabled })
                  }
                  className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-bold uppercase ${
                    subBrands.prive.enabled
                      ? "border-[#C9A96E] bg-[#C9A96E] text-[#070709]"
                      : "border-[#262320] bg-[#111114] text-[#9D9589]"
                  }`}
                >
                  {subBrands.prive.enabled ? "PRIVÉ ON" : "PRIVÉ OFF"}
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updatePriveSubBrand({
                      showInNav: !subBrands.prive.showInNav,
                    })
                  }
                  className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                    subBrands.prive.showInNav
                      ? "border-[#F5F0E8] bg-[#111114] text-[#F5F0E8]"
                      : "border-[#262320] bg-[#111114] text-[#9D9589]"
                  }`}
                >
                  NAV: {subBrands.prive.showInNav ? "SHOWN" : "HIDDEN"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  PRIVÉ MASTER STATUS
                </label>
                <select
                  suppressHydrationWarning
                  value={subBrands.prive.status}
                  onChange={(e) =>
                    updatePriveSubBrand({
                      status: e.target.value as GateStatus,
                    })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] text-[#F5F0E8]"
                >
                  <option value="coming_soon_undated">Coming Soon — Undated</option>
                  <option value="coming_soon_dated">
                    Coming Soon — Dated Countdown
                  </option>
                  <option value="live">Live Luxury Store</option>
                  <option value="hidden">Hidden</option>
                </select>
                <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-[#9D9589]">
                  Governs /prive, /drops, /archive, /vote &amp; /submit together.
                </p>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  EMBEDDED TRAILER BUTTON
                </label>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    updatePriveSubBrand({
                      trailerEnabled: !subBrands.prive.trailerEnabled,
                    })
                  }
                  className={`h-9 w-full cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-bold uppercase ${
                    subBrands.prive.trailerEnabled
                      ? "border-[#C9A96E] bg-[#C9A96E] text-[#070709]"
                      : "border-[#262320] bg-[#111114] text-[#9D9589]"
                  }`}
                >
                  TRAILER MODAL: {subBrands.prive.trailerEnabled ? "ON" : "OFF"}
                </button>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  PRIVÉ NAME
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.prive.name}
                  onChange={(e) =>
                    updatePriveSubBrand({ name: e.target.value })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 text-[12px] font-semibold text-[#F5F0E8]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  EYEBROW
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.prive.eyebrow}
                  onChange={(e) =>
                    updatePriveSubBrand({ eyebrow: e.target.value })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] uppercase text-[#F5F0E8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  TAGLINE
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  value={subBrands.prive.tagline}
                  onChange={(e) =>
                    updatePriveSubBrand({ tagline: e.target.value })
                  }
                  className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 text-[12px] text-[#F5F0E8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  PRIVÉ BACKGROUND IMAGE
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    suppressHydrationWarning
                    value={
                      GATE_BG_PRESETS.some(
                        (p) => p.url === subBrands.prive.backgroundImage
                      )
                        ? subBrands.prive.backgroundImage
                        : ""
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        updatePriveSubBrand({ backgroundImage: e.target.value });
                      }
                    }}
                    className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] text-[#F5F0E8]"
                  >
                    <option value="">Choose Studio Image Preset...</option>
                    {GATE_BG_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={subBrands.prive.backgroundImage}
                    onChange={(e) =>
                      updatePriveSubBrand({ backgroundImage: e.target.value })
                    }
                    className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] text-[#F5F0E8]"
                  />
                </div>
              </div>

              {subBrands.prive.status === "coming_soon_dated" ? (
                <div className="sm:col-span-2 space-y-2">
                  <label className="block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                    PRIVÉ OPENING DATE (ISO)
                  </label>
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={subBrands.prive.launchDate || ""}
                    onChange={(e) =>
                      updatePriveSubBrand({ launchDate: e.target.value })
                    }
                    placeholder="2026-12-30T14:30:00.000Z"
                    className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] text-[#F5F0E8]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => updatePriveSubBrand({ launchDate: "" })}
                      className="h-7 cursor-pointer rounded-[2px] border border-[#262320] bg-[#111114] px-2 font-mono text-[9px] font-semibold uppercase text-[#F5F0E8]"
                    >
                      Clear Date
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        updatePriveSubBrand({ launchDate: futureIsoDays(3) })
                      }
                      className="h-7 cursor-pointer rounded-[2px] border border-[#262320] bg-[#111114] px-2 font-mono text-[9px] font-semibold uppercase text-[#C9A96E]"
                    >
                      +3 Days
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        updatePriveSubBrand({ launchDate: futureIsoDays(7) })
                      }
                      className="h-7 cursor-pointer rounded-[2px] border border-[#262320] bg-[#111114] px-2 font-mono text-[9px] font-semibold uppercase text-[#C9A96E]"
                    >
                      +7 Days
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Luxury Palette Pickers */}
              <div className="sm:col-span-2 space-y-2 border-t border-[#262320] pt-3">
                <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#C9A96E]">
                  PRIVÉ LUXURY PALETTE &amp; TYPOGRAPHY
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { key: "bg", label: "BG" },
                      { key: "surface", label: "SURFACE" },
                      { key: "ink", label: "INK" },
                      { key: "accent", label: "GOLD ACCENT" },
                      { key: "border", label: "BORDER" },
                    ] as const
                  ).map((token) => (
                    <label
                      key={token.key}
                      className="flex items-center gap-2 rounded-[2px] border border-[#262320] bg-[#111114] px-2 py-1"
                    >
                      <input
                        type="color"
                        suppressHydrationWarning
                        value={subBrands.prive.palette[token.key]}
                        onChange={(e) =>
                          updatePrivePalette({ [token.key]: e.target.value })
                        }
                        className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-[9px] uppercase text-[#9D9589]">
                        {token.label}
                      </span>
                    </label>
                  ))}

                  <select
                    suppressHydrationWarning
                    aria-label="Privé display font"
                    value={subBrands.prive.palette.displayFont}
                    onChange={(e) =>
                      updatePrivePalette({
                        displayFont: e.target.value as SubBrandThemeTokens["displayFont"],
                      })
                    }
                    className="h-8 rounded-[2px] border border-[#262320] bg-[#111114] px-2 font-mono text-[10px] uppercase text-[#F5F0E8]"
                  >
                    <option value="instrument_serif">Instrument Serif</option>
                    <option value="syne">Syne Display</option>
                    <option value="anton">Anton Poster</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Visual Drop Product Card Design Picker */}
      <section
        id="kx-admin-card-design-picker"
        className="space-y-5 rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                DROP PRODUCT CARD DESIGN (5 GALLERY ARCHITECTURES)
              </h2>
              <p className="text-[12px] text-[#666666]">
                Controls Drops card framing on both the Homepage (/) and /drops.
              </p>
            </div>
          </div>
          <span className="rounded-[2px] bg-[#0A0A0A] px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white">
            ACTIVE: {currentCardDesign}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PRODUCT_CARD_DESIGNS.map((card) => {
            const active = currentCardDesign === card.id;
            return (
              <button
                key={card.id}
                type="button"
                suppressHydrationWarning
                data-card-design={card.id}
                onClick={() =>
                  updateSiteAccess({ productCardDesign: card.id })
                }
                className={`flex cursor-pointer flex-col justify-between rounded-[2px] border p-3 text-left transition-all ${
                  active
                    ? "border-[#000000] bg-[#0A0A0A] text-white"
                    : "border-[#E5E5E7] bg-[#F8F8F9] text-[#000000] hover:border-[#000000]"
                }`}
              >
                <div>
                  <div className="mb-3 overflow-hidden border border-black/10 bg-white p-1.5">
                    {renderCardDesignPreview(card.id)}
                  </div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
                    {card.name}
                  </div>
                  <p
                    className={`mt-1 text-[11px] leading-snug ${
                      active ? "text-white/80" : "text-[#666666]"
                    }`}
                  >
                    {card.tagline}
                  </p>
                </div>
                <div
                  className={`mt-2.5 border-t pt-2 font-mono text-[9px] uppercase tracking-[0.12em] ${
                    active
                      ? "border-white/15 text-white/70"
                      : "border-[#E5E5E7] text-[#666666]"
                  }`}
                >
                  {card.bestFor}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Homepage Section Builder (Add, Subtract, Reorder, Show/Hide) */}
      <section
        id="kx-admin-home-builder"
        className="space-y-5 rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                HOMEPAGE SECTION BUILDER ({enabledCount} ACTIVE ·{" "}
                {hiddenCount} HIDDEN)
              </h2>
              <p className="text-[12px] text-[#666666]">
                Reorder, enable/hide, subtract, or add editorial components on
                /.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draftDirty ? (
              <span className="rounded-[2px] border border-amber-300 bg-amber-50 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-amber-900">
                UNSAVED CHANGES
              </span>
            ) : lastSavedInfo ? (
              <span
                className={`rounded-[2px] border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${
                  lastSavedInfo.via === "error"
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-emerald-300 bg-emerald-50 text-emerald-900"
                }`}
              >
                {lastSavedInfo.via === "sanity_disk"
                  ? "SAVED · SANITY + DISK"
                  : lastSavedInfo.via === "disk"
                    ? "SAVED · DISK"
                    : "SAVE ERROR"}
              </span>
            ) : null}

            {onSaveNow ? (
              <button
                type="button"
                suppressHydrationWarning
                disabled={saving}
                onClick={onSaveNow}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#0A0A0A] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:opacity-85 disabled:opacity-50"
              >
                <span>{saving ? "SAVING..." : "SAVE SEQUENCE NOW"}</span>
              </button>
            ) : null}

            <button
              type="button"
              suppressHydrationWarning
              onClick={handleResetHomeSections}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Default Layout</span>
            </button>
          </div>
        </div>

        {homeSections.length === 0 ? (
          <div className="rounded-[2px] border border-dashed border-[#D4D4D8] bg-[#F8F8F9] p-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
            No homepage sections active. Add components below or click Reset
            Default Layout.
          </div>
        ) : (
          <div className="space-y-2.5">
            {homeSections.map((section, idx) => (
              <div
                key={section.id}
                data-section-id={section.id}
                className={`space-y-3 rounded-[2px] border p-3.5 transition-colors ${
                  section.enabled
                    ? "border-[#E5E5E7] bg-[#F8F8F9]"
                    : "border-dashed border-[#D4D4D8] bg-[#F3F3F5]/70 opacity-85"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center font-mono text-[10px] font-bold ${
                        section.enabled
                          ? "bg-[#0A0A0A] text-white"
                          : "border border-[#D4D4D8] bg-white text-[#666666]"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-syne text-[13px] font-extrabold uppercase">
                          {section.label}
                        </span>
                        <span className="rounded-[2px] border border-[#E5E5E7] bg-white px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#666666]">
                          {section.type}
                        </span>
                        {INTERACTIVE_SECTION_TYPES.has(section.type) ? (
                          <span className="rounded-[2px] bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                            INTERACTIVE
                          </span>
                        ) : null}
                        {!section.enabled ? (
                          <span className="rounded-[2px] bg-[#E5E5E7] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#52525B]">
                            HIDDEN BY DEFAULT
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      suppressHydrationWarning
                      disabled={idx === 0}
                      onClick={() => handleMoveHomeSection(section.id, -1)}
                      aria-label={`Move ${section.label} up`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#000000] hover:border-[#000000] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      disabled={idx === homeSections.length - 1}
                      onClick={() => handleMoveHomeSection(section.id, 1)}
                      aria-label={`Move ${section.label} down`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#000000] hover:border-[#000000] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleToggleHomeSection(section.id)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 font-mono text-[10px] font-semibold uppercase transition-colors ${
                        section.enabled
                          ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                          : "border-[#0A0A0A] bg-white font-bold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                      }`}
                    >
                      {section.enabled ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                      <span>
                        {section.enabled ? "SHOWN" : "HIDDEN — ENABLE"}
                      </span>
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleRemoveHomeSection(section.id)}
                      aria-label={`Remove ${section.label}`}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[10px] font-semibold uppercase text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {section.type === "offer_game" &&
                !draft.engagement.gameEnabled ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                    Note: Enable the Offer Mini-Game in the Offers &amp; Games
                    tab for this slot to render live on /.
                  </p>
                ) : null}

                {section.type === "editorial_banner" ||
                section.type === "drops_coming_soon" ||
                section.type === "split_campaign_feature" ? (
                  <div className="grid grid-cols-1 gap-2.5 border-t border-[#E5E5E7] pt-3 sm:grid-cols-2">
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customTitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customTitle: e.target.value,
                        })
                      }
                      placeholder={
                        section.type === "editorial_banner"
                          ? "Banner Headline"
                          : "Section Headline"
                      }
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-syne text-[12px] font-bold uppercase"
                    />
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customSubtitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customSubtitle: e.target.value,
                        })
                      }
                      placeholder={
                        section.type === "editorial_banner"
                          ? "Banner Subtitle"
                          : "Section Subtitle"
                      }
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px]"
                    />
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customCtaLabel || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customCtaLabel: e.target.value,
                        })
                      }
                      placeholder="CTA Label (e.g. EXPLORE CORE)"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px] uppercase"
                    />
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customCtaHref || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customCtaHref: e.target.value,
                        })
                      }
                      placeholder="CTA Route (e.g. /core)"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px]"
                    />
                  </div>
                ) : null}

                {section.type === "founder_quote" ? (
                  <div className="grid grid-cols-1 gap-2.5 border-t border-[#E5E5E7] pt-3 sm:grid-cols-2">
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customTitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customTitle: e.target.value,
                        })
                      }
                      placeholder="Quote Headline"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-syne text-[12px] font-bold uppercase"
                    />
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customSubtitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customSubtitle: e.target.value,
                        })
                      }
                      placeholder="Quote Subline / Attribution"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px]"
                    />
                  </div>
                ) : null}

                {section.type === "manifesto_ticker" ? (
                  <div className="border-t border-[#E5E5E7] pt-3">
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customTitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customTitle: e.target.value,
                        })
                      }
                      placeholder="Ticker Ribbon Text (e.g. CRAFTED IN INDIA · 400–460 GSM...)"
                      className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px] uppercase"
                    />
                  </div>
                ) : null}

                {section.type === "edition_vault_ticker" ||
                section.type === "kinetic_runway_deck" ||
                section.type === "atelier_dissection" ||
                section.type === "craft_before_after" ||
                section.type === "live_fabric_loom" ? (
                  <div className="grid grid-cols-1 gap-2.5 border-t border-[#E5E5E7] pt-3 sm:grid-cols-2">
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customTitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customTitle: e.target.value,
                        })
                      }
                      placeholder="Custom Section Headline (optional)"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-syne text-[12px] font-bold uppercase"
                    />
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={section.customSubtitle || ""}
                      onChange={(e) =>
                        handleUpdateHomeSection(section.id, {
                          customSubtitle: e.target.value,
                        })
                      }
                      placeholder="Custom Section Subtitle (optional)"
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px]"
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {/* + ADD COMPONENT Bar */}
        <div className="border-t border-[#E5E5E7] pt-4">
          <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">
            + ADD COMPONENT TO HOMEPAGE
          </div>
          <div className="flex flex-wrap gap-2">
            {missingBuiltinCatalog.map((entry) => (
              <button
                key={entry.type}
                type="button"
                suppressHydrationWarning
                onClick={() => handleAddHomeSection(entry.type)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
              >
                <Plus className="h-3 w-3" />
                <span>{entry.defaultLabel}</span>
              </button>
            ))}
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => handleAddHomeSection("editorial_banner")}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#0A0A0A] bg-[#0A0A0A] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:opacity-85"
            >
              <Plus className="h-3 w-3" />
              <span>Editorial Banner</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. Homepage Focus & Nav Order */}
      <section className="space-y-5 rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#E5E5E7] pb-3">
          <Globe className="h-4 w-4 text-[#000000]" />
          <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
            HOMEPAGE FOCUS &amp; NAVBAR ORDER
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              HOMEPAGE HERO FOCUS
            </label>
            <select
              suppressHydrationWarning
              value={siteAccess.homeFocus}
              onChange={(e) =>
                updateSiteAccess({
                  homeFocus: e.target.value as SiteAccessConfig["homeFocus"],
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            >
              <option value="core_first">Core First (Standalone)</option>
              <option value="split">Split (Core + Drops)</option>
              <option value="drops_first">Drops First</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              HOMEPAGE DROPS DISPLAY
            </label>
            <select
              suppressHydrationWarning
              value={siteAccess.homeDropsDisplay}
              onChange={(e) =>
                updateSiteAccess({
                  homeDropsDisplay: e.target
                    .value as SiteAccessConfig["homeDropsDisplay"],
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            >
              <option value="coming_soon_banner">Coming Soon Banner</option>
              <option value="teaser_strip">Redacted Teaser Strip</option>
              <option value="full_hero">Full Drop Grid</option>
              <option value="hidden">Hidden on Home</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
            NAVBAR LINK ORDER (#KX-NAV)
          </label>
          <div className="flex flex-wrap gap-2">
            {siteAccess.navOrder.map((key, idx) => (
              <div
                key={key}
                className="inline-flex items-center gap-2 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 py-1.5"
              >
                <span className="font-mono text-[11px] font-bold uppercase">
                  {idx + 1}. {key}
                </span>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === 0}
                  onClick={() => moveNavKey(key, -1)}
                  aria-label={`Move ${key} left`}
                  className="cursor-pointer p-0.5 text-[#666666] hover:text-black disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3 -rotate-90" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === siteAccess.navOrder.length - 1}
                  onClick={() => moveNavKey(key, 1)}
                  aria-label={`Move ${key} right`}
                  className="cursor-pointer p-0.5 text-[#666666] hover:text-black disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3 -rotate-90" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Per-Page Gates */}
      <section className="space-y-4 rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6">
        <div className="border-b border-[#E5E5E7] pb-3">
          <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
            PER-PAGE GATE CONTROLS
          </h2>
          <p className="text-[12px] text-[#666666]">
            Toggle any route between Live, Undated Coming Soon, Dated Countdown,
            or Hidden.
          </p>
        </div>

        <div className="space-y-4">
          {MANAGED_PAGE_KEYS.map((key) => {
            const gate = siteAccess.pages[key];
            return (
              <div
                key={key}
                className="space-y-3 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-syne text-[13px] font-extrabold uppercase">
                      /{key === "home" ? "" : key}
                    </span>
                    <span
                      className={`rounded-[2px] px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        gate.status === "live"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {gate.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      suppressHydrationWarning
                      value={gate.status}
                      onChange={(e) =>
                        updatePageGate(key, {
                          status: e.target.value as GateStatus,
                        })
                      }
                      className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                    >
                      {GATE_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      suppressHydrationWarning
                      value={gate.navBadge || ""}
                      onChange={(e) =>
                        updatePageGate(key, { navBadge: e.target.value })
                      }
                      placeholder="Nav badge (SOON/LIVE)"
                      className="h-9 w-36 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={gate.headline}
                    onChange={(e) =>
                      updatePageGate(key, { headline: e.target.value })
                    }
                    placeholder="Gate headline"
                    className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-syne text-[12px] font-bold uppercase"
                  />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={gate.subline}
                    onChange={(e) =>
                      updatePageGate(key, { subline: e.target.value })
                    }
                    placeholder="Gate subline"
                    className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px]"
                  />
                </div>

                {gate.status === "coming_soon_dated" ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={gate.launchDate || ""}
                      onChange={(e) =>
                        updatePageGate(key, { launchDate: e.target.value })
                      }
                      placeholder="ISO Launch Date (e.g. 2026-12-25T14:30:00.000Z)"
                      className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => updatePageGate(key, { launchDate: "" })}
                        className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                      >
                        Clear Date
                      </button>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() =>
                          updatePageGate(key, { launchDate: futureIsoDays(3) })
                        }
                        className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                      >
                        +3 Days
                      </button>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() =>
                          updatePageGate(key, { launchDate: futureIsoDays(7) })
                        }
                        className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[9px] font-semibold uppercase hover:border-[#000000]"
                      >
                        +7 Days
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      updatePageGate(key, {
                        showEmailSignup: !gate.showEmailSignup,
                      })
                    }
                    className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] uppercase ${
                      gate.showEmailSignup
                        ? "border-black bg-black text-white"
                        : "border-[#E5E5E7] bg-white text-[#666666]"
                    }`}
                  >
                    Email Capture: {gate.showEmailSignup ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      updatePageGate(key, {
                        showOfferWidget: !gate.showOfferWidget,
                      })
                    }
                    className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] uppercase ${
                      gate.showOfferWidget
                        ? "border-black bg-black text-white"
                        : "border-[#E5E5E7] bg-white text-[#666666]"
                    }`}
                  >
                    Offer Game Slot: {gate.showOfferWidget ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      updatePageGate(key, {
                        allowWaitlistAccessCode: !gate.allowWaitlistAccessCode,
                      })
                    }
                    className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] uppercase ${
                      gate.allowWaitlistAccessCode
                        ? "border-black bg-black text-white"
                        : "border-[#E5E5E7] bg-white text-[#666666]"
                    }`}
                  >
                    Passcode Bypass: {gate.allowWaitlistAccessCode ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
