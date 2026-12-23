"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Globe,
  LayoutTemplate,
  Lock,
  Plus,
  Rocket,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AdminDateTimeField,
  AdminSegmentedTabs,
  AdminSwitch,
} from "@/components/admin/AdminUi";
import {
  DEFAULT_HOME_SECTIONS,
  DEFAULT_LAUNCH_SEQUENCE,
  DEFAULT_PREVIEW_ACCESS,
  DEFAULT_SUB_BRANDS_CONFIG,
  HOME_LAYOUT_PRESETS,
  HOME_SECTION_CATALOG,
  MANAGED_PAGE_KEYS,
  PRODUCT_CARD_DESIGNS,
  applyHomeLayoutPreset,
  applyLaunchPhasePreset,
  reorderOrderedItems,
  type ComingSoonGate,
  type CoreSubBrandConfig,
  type GateStatus,
  type HomeLayoutPresetId,
  type HomeSectionItem,
  type HomeSectionType,
  type LaunchPhaseEntry,
  type LaunchPhaseId,
  type LaunchSequenceConfig,
  type ManagedPageKey,
  type PreviewAccessConfig,
  type PriveSubBrandConfig,
  type ProductCardDesign,
  type SiteAccessConfig,
  type StorefrontConfig,
  type SubBrandThemeTokens,
  type SubBrandsConfig,
} from "@/lib/core-catalog";

export type PagesGatesSubTab = "launch" | "houses" | "preview";

interface PagesComingSoonTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
  mode?: "gates" | "studio" | "all";
  subTab?: PagesGatesSubTab;
  onSubTabChange?: (next: PagesGatesSubTab) => void;
  onApplyLaunchPhase?: (phaseId: LaunchPhaseId) => void;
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
  mode = "all",
  subTab: controlledSubTab,
  onSubTabChange,
  onApplyLaunchPhase,
  onSaveNow,
  saving = false,
  draftDirty = false,
  lastSavedInfo = null,
}: PagesComingSoonTabProps) {
  const { siteAccess } = draft;
  const subBrands: SubBrandsConfig = draft.subBrands || DEFAULT_SUB_BRANDS_CONFIG;
  const launchSequence: LaunchSequenceConfig =
    draft.launchSequence || DEFAULT_LAUNCH_SEQUENCE;
  const previewAccess: PreviewAccessConfig =
    draft.previewAccess || DEFAULT_PREVIEW_ACCESS;
  const gsmRangeLabel =
    draft.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const [previewUrlCopied, setPreviewUrlCopied] = useState(false);
  const [internalSubTab, setInternalSubTab] =
    useState<PagesGatesSubTab>("launch");
  const activeSubTab = controlledSubTab ?? internalSubTab;
  const setActiveSubTab = (next: PagesGatesSubTab) => {
    setInternalSubTab(next);
    onSubTabChange?.(next);
  };
  const showLaunch =
    mode === "all" || (mode === "gates" && activeSubTab === "launch");
  const showHouses =
    mode === "all" || (mode === "gates" && activeSubTab === "houses");
  const showPreview =
    mode === "all" || (mode === "gates" && activeSubTab === "preview");
  const showStudio = mode === "all" || mode === "studio";

  const homeSections = Array.isArray(siteAccess.homeSections)
    ? siteAccess.homeSections
    : DEFAULT_HOME_SECTIONS;

  const currentCardDesign: ProductCardDesign =
    siteAccess.productCardDesign || "gallery_frameless";

  const updateSiteAccess = (patch: Partial<SiteAccessConfig>) => {
    patchDraft("siteAccess", { ...siteAccess, ...patch });
  };

  const updateLaunchSequence = (patch: Partial<LaunchSequenceConfig>) => {
    patchDraft("launchSequence", { ...launchSequence, ...patch });
  };

  const updateLaunchPhaseEntry = (
    phaseId: LaunchPhaseId,
    patch: Partial<LaunchPhaseEntry>
  ) => {
    updateLaunchSequence({
      phases: launchSequence.phases.map((p) =>
        p.id === phaseId ? { ...p, ...patch } : p
      ),
    });
  };

  const handleActivatePhase = (phaseId: LaunchPhaseId) => {
    if (onApplyLaunchPhase) {
      onApplyLaunchPhase(phaseId);
      return;
    }
    const next = applyLaunchPhasePreset(draft, phaseId);
    patchDraft("launchSequence", next.launchSequence);
    patchDraft("siteAccess", next.siteAccess);
    patchDraft("subBrands", next.subBrands);
    patchDraft("coreStore", next.coreStore);
    patchDraft("engagement", next.engagement);
  };

  const updatePreviewAccess = (patch: Partial<PreviewAccessConfig>) => {
    patchDraft("previewAccess", { ...previewAccess, ...patch });
  };

  const handleCopySecretPreviewUrl = async () => {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    const code = (previewAccess.previewCode || "KNITX-PREVIEW").trim();
    const url = `${window.location.origin}/?preview=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setPreviewUrlCopied(true);
      window.setTimeout(() => setPreviewUrlCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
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
                customTitle: `CRAFTED IN INDIA · ${gsmRangeLabel.toUpperCase()} HEAVYWEIGHT · ZERO DEADSTOCK · CURATED COLORWAYS · NUMBERED EDITIONS`,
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
                    customSubtitle: `Milled in heavyweight ${gsmRangeLabel} combed French terry, garment-dyed in small batches, and finished with subtle woven branding.`,
                    customCtaLabel: "EXPLORE CORE",
                    customCtaHref: "/core",
                  }
                : {}),
    };
    setHomeSections([...homeSections, newItem]);
  };

  const handleResetHomeSections = () => {
    const resetSections = applyHomeLayoutPreset(
      "editorial_flagship",
      DEFAULT_HOME_SECTIONS
    );
    updateSiteAccess({
      homeSections: resetSections,
      activeHomeLayoutPreset: "editorial_flagship",
    });
  };

  const handleApplyHomePreset = (presetId: HomeLayoutPresetId) => {
    const nextSections = applyHomeLayoutPreset(presetId, homeSections);
    updateSiteAccess({
      homeSections: nextSections,
      activeHomeLayoutPreset: presetId,
    });
  };

  const activeHomePresetId: HomeLayoutPresetId =
    siteAccess.activeHomeLayoutPreset || "editorial_flagship";

  const enabledCount = homeSections.filter((s) => s.enabled).length;
  const hiddenCount = Math.max(0, homeSections.length - enabledCount);

  const missingBuiltinCatalog = HOME_SECTION_CATALOG.filter(
    (entry) =>
      !entry.repeatable && !homeSections.some((s) => s.type === entry.type)
  );

  return (
    <div id="kx-admin-pages-tab" className="space-y-6">
      {mode === "gates" && !controlledSubTab ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminSegmentedTabs
            value={activeSubTab}
            onChange={setActiveSubTab}
            tabs={[
              { id: "launch", label: "Launch & Coming Soon" },
              { id: "houses", label: "Core & Privé Houses" },
              { id: "preview", label: "Preview & Testers" },
            ]}
          />
        </div>
      ) : null}

      {showLaunch ? (
      <>
      {/* 0. Site-Wide Coming Soon Gate */}
      <section
        id="kx-admin-site-coming-soon"
        className={`space-y-5 rounded-xl border border-[#E8E8EC] border-t-2 bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
          siteAccess.siteWideComingSoon
            ? "border-t-[#E11D2E]"
            : "border-t-[#09090B]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEFF3] pb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#52525B]" />
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
                Whole-Site Coming Soon Gate
              </h2>
              <p className="text-[12.5px] text-[#71717A]">
                Lock the entire public storefront behind the Two Houses showcase (/admin and /studio always stay accessible).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AdminSwitch
              checked={siteAccess.siteWideComingSoon}
              onCheckedChange={(checked) =>
                updateSiteAccess({ siteWideComingSoon: checked })
              }
              label={
                siteAccess.siteWideComingSoon
                  ? "Coming Soon Active"
                  : "Storefront Open"
              }
              tone="danger"
            />
            {onSaveNow ? (
              <button
                type="button"
                suppressHydrationWarning
                disabled={saving}
                onClick={onSaveNow}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3.5 text-[12px] font-medium text-[#09090B] hover:border-[#09090B] disabled:opacity-50"
              >
                <span>{saving ? "Saving..." : "Save Gate"}</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Gate Mode
            </label>
            <select
              suppressHydrationWarning
              value={siteAccess.siteGate.status}
              onChange={(e) =>
                updateSiteGate({ status: e.target.value as GateStatus })
              }
              className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3 text-[13px] text-[#09090B]"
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
            <AdminDateTimeField
              id="kx-admin-site-gate-date"
              label="Opening Date & Time"
              value={siteAccess.siteGate.launchDate || ""}
              onChange={(nextIso) => updateSiteGate({ launchDate: nextIso })}
            />
          ) : null}

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Headline
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={siteAccess.siteGate.headline}
              onChange={(e) => updateSiteGate({ headline: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3 text-[13px] font-semibold uppercase"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Subline
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={siteAccess.siteGate.subline}
              onChange={(e) => updateSiteGate({ subline: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3 text-[13px]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Full-Screen Background Photo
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
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-2.5 text-[12.5px]"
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
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3 font-mono text-[12px]"
              />
            </div>
          </div>

          <div className="flex items-end">
            <div className="w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-4 py-2.5">
              <AdminSwitch
                checked={siteAccess.siteGate.showTrailerButton !== false}
                onCheckedChange={(checked) =>
                  updateSiteGate({ showTrailerButton: checked })
                }
                label="Watch Campaign Film button"
                description="Show video trailer modal trigger on Coming Soon screen"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 0.5. 5-Phase Launch Sequence Controller */}
      <section
        id="kx-admin-launch-sequence"
        className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFF3] pb-4">
          <div className="flex items-center gap-2.5">
            <Rocket className="h-4 w-4 text-[#52525B]" />
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
                5-Phase Launch Sequence
              </h2>
              <p className="text-[12.5px] text-[#71717A]">
                Pick target launch dates, toggle countdown &amp; spin wheel, and switch public phases in one click.
              </p>
            </div>
          </div>

          {onSaveNow ? (
            <button
              type="button"
              suppressHydrationWarning
              disabled={saving}
              onClick={onSaveNow}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3.5 text-[12px] font-medium text-[#09090B] hover:border-[#09090B] disabled:opacity-50"
            >
              <span>{saving ? "Saving..." : "Save Sequence"}</span>
            </button>
          ) : null}
        </div>

        <div className="space-y-3">
          {launchSequence.phases.map((phase, idx) => {
            const isActive = launchSequence.activePhase === phase.id;
            return (
              <div
                key={phase.id}
                className={`space-y-3.5 rounded-xl border p-4 transition-colors ${
                  isActive
                    ? "border-[#09090B] bg-[#FAFAFB]"
                    : "border-[#E8E8EC] bg-[#FFFFFF]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B] font-mono text-[10px] font-semibold text-white">
                      0{idx + 1}
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#09090B]">
                        {phase.label}
                      </p>
                      <p className="text-[12px] text-[#71717A]">
                        {phase.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <AdminSwitch
                      checked={phase.showCountdown}
                      onCheckedChange={(checked) =>
                        updateLaunchPhaseEntry(phase.id, { showCountdown: checked })
                      }
                      label="Countdown"
                    />
                    <AdminSwitch
                      checked={phase.offerWheelEnabled}
                      onCheckedChange={(checked) =>
                        updateLaunchPhaseEntry(phase.id, {
                          offerWheelEnabled: checked,
                        })
                      }
                      label="Spin Wheel"
                    />
                    <button
                      type="button"
                      suppressHydrationWarning
                      data-phase-activate={phase.id}
                      onClick={() => handleActivatePhase(phase.id)}
                      className={`h-8 cursor-pointer rounded-lg px-3.5 text-[12px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#E11D2E] text-white"
                          : "bg-[#09090B] text-white hover:opacity-85"
                      }`}
                    >
                      {isActive ? "Active Phase" : "Activate Phase"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-[#71717A]">
                      Phase Title
                    </label>
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={phase.label}
                      onChange={(e) =>
                        updateLaunchPhaseEntry(phase.id, { label: e.target.value })
                      }
                      placeholder="Phase Label"
                      className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[12.5px] font-medium"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <AdminDateTimeField
                      label="Target Date"
                      value={phase.targetDate}
                      onChange={(nextIso) =>
                        updateLaunchPhaseEntry(phase.id, { targetDate: nextIso })
                      }
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] font-medium text-[#71717A]">
                      Team Notes
                    </label>
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={phase.notes}
                      onChange={(e) =>
                        updateLaunchPhaseEntry(phase.id, { notes: e.target.value })
                      }
                      placeholder="Internal rollout notes"
                      className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[12.5px]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </>
      ) : null}

      {showPreview ? (
      <section
        id="kx-admin-preview-access"
        className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFF3] pb-4">
          <div className="flex items-center gap-2.5">
            <Eye className="h-4 w-4 text-[#52525B]" />
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
                Founder Secret Preview Access
              </h2>
              <p className="text-[12.5px] text-[#71717A]">
                Share /?preview=CODE or whitelist Firebase accounts to test live phases while public visitors stay on Coming Soon.
              </p>
            </div>
          </div>

          <AdminSwitch
            checked={previewAccess.enabled}
            onCheckedChange={(checked) =>
              updatePreviewAccess({ enabled: checked })
            }
            label={previewAccess.enabled ? "Preview Enabled" : "Preview Disabled"}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Secret Preview Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                suppressHydrationWarning
                value={previewAccess.previewCode}
                onChange={(e) =>
                  updatePreviewAccess({ previewCode: e.target.value })
                }
                placeholder="KNITX-PREVIEW"
                className="h-10 flex-1 rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] px-3 font-mono text-[12.5px] font-semibold uppercase"
              />
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => void handleCopySecretPreviewUrl()}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#09090B] px-3.5 text-[12px] font-medium text-white hover:opacity-85"
              >
                {previewUrlCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Secret Preview URL</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#3F3F46]">
              Authorized Tester Emails (one per line or comma-separated)
            </label>
            <textarea
              suppressHydrationWarning
              rows={2}
              value={(previewAccess.testerEmails || []).join("\n")}
              onChange={(e) =>
                updatePreviewAccess({
                  testerEmails: e.target.value
                    .split(/[\n,]/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="founder@knitx.in"
              className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] p-2.5 text-[12.5px]"
            />
          </div>
        </div>
      </section>
      ) : null}

      {showHouses ? (
      <>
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
                Configure everyday KNITX Core essentials independently from the exclusive KNITX Privé community house.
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
                <div className="sm:col-span-2">
                  <AdminDateTimeField
                    label="Core Opening Date & Time"
                    value={siteAccess.pages.core.launchDate || ""}
                    onChange={(nextIso) =>
                      updatePageGate("core", { launchDate: nextIso })
                    }
                  />
                </div>
              ) : null}
            </div>
          </div>

          {/* KNITX PRIVÉ Card */}
          <div className="space-y-4 rounded-[2px] border border-[#262320] bg-[#070709] p-5 text-[#F5F0E8]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262320] pb-3">
              <div>
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#C9A96E]">
                  PREMIUM EXCLUSIVE DROPS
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
                  <option value="live">Full Live Salon</option>
                  <option value="hidden">Hidden</option>
                </select>
                <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-[#9D9589]">
                  Governs /prive, /drops, /archive, /vote &amp; /submit together.
                </p>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9D9589]">
                  PRIVÉ EXPERIENCE MODE
                </label>
                <select
                  suppressHydrationWarning
                  value={subBrands.prive.glimpseMode || "sealed"}
                  onChange={(e) => {
                    const nextMode = e.target.value as NonNullable<
                      PriveSubBrandConfig["glimpseMode"]
                    >;
                    updatePriveSubBrand({
                      glimpseMode: nextMode,
                      ...(nextMode === "live"
                        ? { status: "live" }
                        : nextMode === "handmade_glimpses" &&
                            subBrands.prive.status === "live"
                          ? { status: "coming_soon_undated" }
                          : {}),
                    });
                  }}
                  className="h-9 w-full rounded-[2px] border border-[#262320] bg-[#111114] px-2.5 font-mono text-[11px] text-[#F5F0E8]"
                >
                  <option value="sealed">Sealed / Coming Soon</option>
                  <option value="handmade_glimpses">Handmade Glimpses</option>
                  <option value="live">Full Live Salon</option>
                </select>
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
                <div className="sm:col-span-2 rounded-lg bg-[#111114] p-3">
                  <AdminDateTimeField
                    label="Privé Opening Date & Time"
                    value={subBrands.prive.launchDate || ""}
                    onChange={(nextIso) =>
                      updatePriveSubBrand({ launchDate: nextIso })
                    }
                  />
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
      </>
      ) : null}

      {showStudio ? (
      <>
      {/* 1. Visual Drop Product Card Design Picker */}
      <section
        id="kx-admin-card-design-picker"
        className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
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
        className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECF0] pb-4">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="h-4 w-4 text-[#111114]" />
            <div>
              <h2 className="text-sm font-semibold text-[#111114]">
                Homepage Section Builder ({enabledCount} active · {hiddenCount}{" "}
                hidden)
              </h2>
              <p className="text-xs text-[#6B6B73]">
                Switch between 4 curated Default Homepage Layouts or customize individual sections below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draftDirty ? (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-medium text-amber-900">
                Unsaved changes
              </span>
            ) : lastSavedInfo ? (
              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                  lastSavedInfo.via === "error"
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-emerald-300 bg-emerald-50 text-emerald-900"
                }`}
              >
                {lastSavedInfo.via === "sanity_disk"
                  ? "Saved · Sanity + Disk"
                  : lastSavedInfo.via === "disk"
                    ? "Saved · Disk"
                    : "Save error"}
              </span>
            ) : null}

            {onSaveNow ? (
              <button
                type="button"
                suppressHydrationWarning
                disabled={saving}
                onClick={onSaveNow}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A0A0A] px-3.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                <span>{saving ? "Saving..." : "Save Sequence"}</span>
              </button>
            ) : null}

            <button
              type="button"
              suppressHydrationWarning
              onClick={handleResetHomeSections}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Default 1</span>
            </button>
          </div>
        </div>

        {/* 4 Default Homepage Layout Presets Picker */}
        <div
          id="kx-admin-home-presets"
          className="space-y-3 rounded-xl border border-[#ECECF0] bg-[#FAFAFB] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#111114]">
                Default Homepage Layout Presets (4 Flagship Architectures)
              </h3>
              <p className="text-[11px] text-[#6B6B73]">
                1-click swap preserving your custom copy and banners. Click Save Sequence to publish live.
              </p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6B73]">
              ACTIVE: {activeHomePresetId.replace(/_/g, " ")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {HOME_LAYOUT_PRESETS.map((preset) => {
              const isSelected = activeHomePresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  data-home-preset={preset.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                    isSelected
                      ? "border-[#0A0A0A] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.06)] ring-1 ring-[#0A0A0A]"
                      : "border-[#E8E8EC] bg-white hover:border-[#111114]/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B6B73]">
                        {preset.shortLabel}
                      </span>
                      {isSelected ? (
                        <span className="rounded-full bg-[#0A0A0A] px-2 py-0.5 text-[9.5px] font-medium text-white">
                          Active
                        </span>
                      ) : (
                        <span className="font-mono text-[9.5px] text-[#8E8E96]">
                          {preset.activeSectionIds.length} acts
                        </span>
                      )}
                    </div>

                    <h4 className="mt-1.5 text-[13px] font-semibold text-[#111114]">
                      {preset.name}
                    </h4>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6B6B73]">
                      {preset.tagline}
                    </p>

                    {/* Mini Wireframe Block Stack */}
                    <div className="mt-3 space-y-1 rounded-lg border border-[#ECECF0] bg-[#FAFAFB] p-2">
                      {preset.wireframeBlocks.slice(0, 6).map((block, bIdx) => (
                        <div
                          key={`${preset.id}-wf-${bIdx}`}
                          className={`truncate rounded px-2 py-0.5 font-mono text-[9px] ${
                            bIdx === 0
                              ? "bg-[#111114] text-white"
                              : "bg-white text-[#55555C] border border-[#E8E8EC]"
                          }`}
                        >
                          {block}
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => handleApplyHomePreset(preset.id)}
                    className={`mt-3.5 h-8 w-full cursor-pointer rounded-lg text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-[#F4F4F6] text-[#111114] hover:bg-[#E8E8EC]"
                        : "bg-[#0A0A0A] text-white hover:opacity-90"
                    }`}
                  >
                    {isSelected ? "Re-Apply Preset" : "Apply Preset"}
                  </button>
                </div>
              );
            })}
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
                      placeholder={`Ticker Ribbon Text (e.g. CRAFTED IN INDIA · ${gsmRangeLabel}...)`}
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
      <section className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#EFEFF3] pb-3">
          <Globe className="h-4 w-4 text-[#52525B]" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
            Homepage Focus &amp; Navigation Order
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
          <label className="mb-2 block text-[12px] font-medium text-[#3F3F46]">
            Top Navigation Link Order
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
      </>
      ) : null}

      {showHouses ? (
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="border-b border-[#EFEFF3] pb-3">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
            Per-Page Gate Controls
          </h2>
          <p className="text-[12.5px] text-[#71717A]">
            Set any route to Live, Coming Soon, Dated Countdown, or Hidden.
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
                  <AdminDateTimeField
                    label="Opening Date & Time"
                    value={gate.launchDate || ""}
                    onChange={(nextIso) =>
                      updatePageGate(key, { launchDate: nextIso })
                    }
                  />
                ) : null}

                <div className="grid grid-cols-1 gap-3 border-t border-[#E8E8EC] pt-3 sm:grid-cols-3">
                  <AdminSwitch
                    checked={gate.showEmailSignup}
                    onCheckedChange={(checked) =>
                      updatePageGate(key, { showEmailSignup: checked })
                    }
                    label="Email Capture"
                  />
                  <AdminSwitch
                    checked={gate.showOfferWidget}
                    onCheckedChange={(checked) =>
                      updatePageGate(key, { showOfferWidget: checked })
                    }
                    label="Offer Spin Slot"
                  />
                  <AdminSwitch
                    checked={gate.allowWaitlistAccessCode}
                    onCheckedChange={(checked) =>
                      updatePageGate(key, { allowWaitlistAccessCode: checked })
                    }
                    label="Passcode Bypass"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      ) : null}
    </div>
  );
}
