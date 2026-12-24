"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  LayoutTemplate,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import PagesComingSoonTab from "@/components/admin/tabs/PagesComingSoonTab";
import {
  DEFAULT_PAGE_LAYOUTS,
  HOME_LAYOUT_PRESETS,
  PAGE_LAYOUT_CATALOG,
  PRODUCT_CARD_DESIGNS,
  applyHomeLayoutPreset,
  type HomeLayoutPresetId,
  type PageLayoutOption,
  type PageLayoutsConfig,
  type ProductCardDesign,
  type StorefrontConfig,
} from "@/lib/core-catalog";

type LayoutPageId =
  | "home"
  | "core"
  | "prive"
  | "drops"
  | "archive"
  | "atelier"
  | "vote"
  | "submit"
  | "comingSoon";

interface PageLayoutsTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
  onApplyCleanDefault: () => void;
  onSaveNow?: () => void;
  saving?: boolean;
  draftDirty?: boolean;
  lastSavedInfo?: {
    via: "sanity_disk" | "disk" | "error";
    studioError?: string;
    timestamp: number;
  } | null;
}

const PAGE_META: ReadonlyArray<{
  id: LayoutPageId;
  label: string;
  previewHref: string;
  description: string;
}> = [
  {
    id: "home",
    label: "Home",
    previewHref: "/",
    description: "Choose a curated homepage preset or fine-tune individual sections.",
  },
  {
    id: "core",
    label: "Core",
    previewHref: "/core",
    description: "Switch how KNITX Core essentials and filters are framed.",
  },
  {
    id: "prive",
    label: "Privé",
    previewHref: "/prive",
    description: "Pick the luxury obsidian presentation for the Privé salon.",
  },
  {
    id: "drops",
    label: "Drops",
    previewHref: "/drops",
    description: "Control both the Drops page grid layout and product card style.",
  },
  {
    id: "archive",
    label: "Archive",
    previewHref: "/archive",
    description: "Switch between gallery plates, roadmap, or a Swiss index table.",
  },
  {
    id: "atelier",
    label: "Atelier",
    previewHref: "/atelier",
    description: "Present craft standards as a manifesto, studio overview, or dossier.",
  },
  {
    id: "vote",
    label: "Vote",
    previewHref: "/vote",
    description: "Show the community ballot as visual cards or a ranked leaderboard.",
  },
  {
    id: "submit",
    label: "Submit",
    previewHref: "/submit",
    description: "Offer a split studio brief or a centered single-column pitch form.",
  },
  {
    id: "comingSoon",
    label: "Coming Soon",
    previewHref: "/",
    description: "Choose full-bleed photo, minimal typography, or a 50/50 split gate.",
  },
];

function getActiveLayoutLabel(
  draft: StorefrontConfig,
  pageId: LayoutPageId
): string {
  if (pageId === "home") {
    const preset = HOME_LAYOUT_PRESETS.find(
      (p) => p.id === (draft.siteAccess.activeHomeLayoutPreset || "editorial_flagship")
    );
    return preset?.shortLabel || "Default 1";
  }
  const pageLayouts = draft.siteAccess.pageLayouts || DEFAULT_PAGE_LAYOUTS;
  const activeId = pageLayouts[pageId];
  const opts = PAGE_LAYOUT_CATALOG[pageId] as ReadonlyArray<PageLayoutOption>;
  return opts.find((o) => o.id === activeId)?.name || activeId;
}

export default function PageLayoutsTab({
  draft,
  patchDraft,
  onApplyCleanDefault,
  onSaveNow,
  saving = false,
  draftDirty = false,
  lastSavedInfo = null,
}: PageLayoutsTabProps) {
  const [selectedPage, setSelectedPage] = useState<LayoutPageId>("home");
  const [showSectionFineTune, setShowSectionFineTune] = useState(false);

  const pageLayouts: PageLayoutsConfig =
    draft.siteAccess.pageLayouts || DEFAULT_PAGE_LAYOUTS;
  const activeHomePresetId: HomeLayoutPresetId =
    draft.siteAccess.activeHomeLayoutPreset || "editorial_flagship";
  const currentMeta =
    PAGE_META.find((p) => p.id === selectedPage) || PAGE_META[0];

  const handleSelectHomePreset = (presetId: HomeLayoutPresetId) => {
    const nextSections = applyHomeLayoutPreset(
      presetId,
      draft.siteAccess.homeSections
    );
    patchDraft("siteAccess", {
      ...draft.siteAccess,
      activeHomeLayoutPreset: presetId,
      homeSections: nextSections,
    });
  };

  const handleSelectPageLayout = <K extends keyof PageLayoutsConfig>(
    pageKey: K,
    layoutId: PageLayoutsConfig[K]
  ) => {
    patchDraft("siteAccess", {
      ...draft.siteAccess,
      pageLayouts: {
        ...pageLayouts,
        [pageKey]: layoutId,
      },
    });
  };

  const handleSelectCardDesign = (design: ProductCardDesign) => {
    patchDraft("siteAccess", {
      ...draft.siteAccess,
      productCardDesign: design,
    });
  };

  const enabledHomeCount = draft.siteAccess.homeSections.filter(
    (s) => s.enabled
  ).length;

  return (
    <div id="kx-admin-layouts-tab" className="space-y-6">
      {/* Clean Recommended Default Banner */}
      <div className="rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B6B73]">
              <Sparkles className="h-3.5 w-3.5 text-[#111114]" />
              <span>Cohesive Storefront Reset</span>
            </div>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[#111114]">
              One-Click Clean Default Layout &amp; Palette
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6B6B73]">
              Sets the crisp Signature Gallery color scheme across every section,
              simplifies the homepage to a balanced 5-act flow, turns off the top
              announcement bar, and restores clean defaults on all pages — while
              keeping your products, gates, and custom copy intact.
            </p>
          </div>
          <button
            id="kx-admin-apply-clean-default"
            type="button"
            suppressHydrationWarning
            onClick={onApplyCleanDefault}
            disabled={saving}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#111114] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Apply Clean Default &amp; Publish</span>
          </button>
        </div>
      </div>

      {/* Horizontal All-Pages Selector */}
      <div className="rounded-xl border border-[#E8E8EC] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {PAGE_META.map((page) => {
            const active = selectedPage === page.id;
            const activeBadge = getActiveLayoutLabel(draft, page.id);
            return (
              <button
                key={page.id}
                type="button"
                suppressHydrationWarning
                data-layout-page-tab={page.id}
                onClick={() => setSelectedPage(page.id)}
                className={`flex shrink-0 cursor-pointer flex-col items-start rounded-lg px-3.5 py-2 text-left transition-colors ${
                  active
                    ? "bg-[#111114] text-white"
                    : "bg-transparent text-[#55555C] hover:bg-[#F4F4F6] hover:text-[#111114]"
                }`}
              >
                <span className="text-xs font-semibold">{page.label}</span>
                <span
                  className={`mt-0.5 text-[10px] ${
                    active ? "text-white/70" : "text-[#8E8E96]"
                  }`}
                >
                  {activeBadge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Page Workspace */}
      <div className="rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECECF0] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <LayoutTemplate className="h-4 w-4 text-[#6B6B73]" />
              <h3 className="text-sm font-semibold text-[#111114]">
                {currentMeta.label} Page Layout
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#6B6B73]">
              {currentMeta.description}
            </p>
          </div>
          <Link
            href={currentMeta.previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114]"
          >
            <span>Preview {currentMeta.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#6B6B73]" />
          </Link>
        </div>

        {/* HOME PRESETS + COLLAPSIBLE SECTION FINE-TUNING */}
        {selectedPage === "home" ? (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {HOME_LAYOUT_PRESETS.map((preset) => {
                const isSelected = activeHomePresetId === preset.id;
                const isRecommended = preset.id === "editorial_flagship";
                return (
                  <button
                    key={preset.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => handleSelectHomePreset(preset.id)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-[#111114] bg-[#FAFAFB] ring-1 ring-[#111114]"
                        : "border-[#E8E8EC] bg-white hover:border-[#111114]/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6B73]">
                            {preset.shortLabel}
                          </span>
                          {isRecommended ? (
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9.5px] font-medium text-emerald-800">
                              Recommended
                            </span>
                          ) : null}
                        </div>
                        {isSelected ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#111114] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-[#111114]">
                        {preset.name}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#6B6B73]">
                        {preset.tagline}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ECECF0] pt-3">
                      {preset.wireframeBlocks.map((block) => (
                        <span
                          key={block}
                          className={`rounded-md px-2 py-0.5 font-mono text-[9.5px] ${
                            isSelected
                              ? "bg-[#111114] text-white"
                              : "bg-[#F4F4F6] text-[#55555C]"
                          }`}
                        >
                          {block}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Collapsible Individual Section Builder */}
            <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB]">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setShowSectionFineTune((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left"
              >
                <div>
                  <span className="text-xs font-semibold text-[#111114]">
                    Fine-Tune Individual Homepage Sections
                  </span>
                  <span className="ml-2 font-mono text-[10px] text-[#6B6B73]">
                    {enabledHomeCount} active
                  </span>
                </div>
                {showSectionFineTune ? (
                  <ChevronUp className="h-4 w-4 text-[#6B6B73]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#6B6B73]" />
                )}
              </button>
              {showSectionFineTune ? (
                <div className="border-t border-[#E8E8EC] bg-white p-4">
                  <PagesComingSoonTab
                    draft={draft}
                    patchDraft={patchDraft}
                    mode="studio"
                    onSaveNow={onSaveNow}
                    saving={saving}
                    draftDirty={draftDirty}
                    lastSavedInfo={lastSavedInfo}
                  />
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          /* ALL OTHER 8 PAGES LAYOUT OPTIONS */
          <div className="mt-5 space-y-6">
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {(PAGE_LAYOUT_CATALOG[selectedPage] as ReadonlyArray<PageLayoutOption>).map(
                (option) => {
                  const isSelected = pageLayouts[selectedPage] === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      suppressHydrationWarning
                      data-layout-option={`${selectedPage}-${option.id}`}
                      onClick={() =>
                        handleSelectPageLayout(
                          selectedPage,
                          option.id as PageLayoutsConfig[typeof selectedPage]
                        )
                      }
                      className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? "border-[#111114] bg-[#FAFAFB] ring-1 ring-[#111114]"
                          : "border-[#E8E8EC] bg-white hover:border-[#111114]/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          {option.recommended ? (
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9.5px] font-medium text-emerald-800">
                              Recommended
                            </span>
                          ) : (
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8E8E96]">
                              Variant
                            </span>
                          )}
                          {isSelected ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#111114] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          ) : null}
                        </div>

                        {/* Minimal Wireframe Preview */}
                        <div className="mt-3 flex flex-col gap-1 rounded-lg border border-[#ECECF0] bg-white p-2.5">
                          {option.wireframeBlocks.map((block, i) => (
                            <div
                              key={block}
                              className={`flex items-center justify-center rounded px-2 font-mono text-[9px] uppercase tracking-[0.1em] ${
                                i === 0
                                  ? "h-6 bg-[#111114] text-white"
                                  : "h-5 bg-[#F4F4F6] text-[#55555C]"
                              }`}
                            >
                              {block}
                            </div>
                          ))}
                        </div>

                        <h4 className="mt-3 text-sm font-semibold text-[#111114]">
                          {option.name}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#6B6B73]">
                          {option.tagline}
                        </p>
                      </div>
                    </button>
                  );
                }
              )}
            </div>

            {/* Bonus: Product Card Style picker inline on Drops */}
            {selectedPage === "drops" ? (
              <div className="border-t border-[#ECECF0] pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B6B73]">
                  Drop Product Card Style
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {PRODUCT_CARD_DESIGNS.map((card) => {
                    const active = draft.siteAccess.productCardDesign === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        suppressHydrationWarning
                        onClick={() => handleSelectCardDesign(card.id)}
                        className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? "border-[#111114] bg-[#111114] text-white"
                            : "border-[#E8E8EC] bg-[#FAFAFB] text-[#111114] hover:border-[#111114]/40"
                        }`}
                      >
                        <div className="text-xs font-semibold">{card.name}</div>
                        <div
                          className={`mt-1 text-[10.5px] leading-snug ${
                            active ? "text-white/75" : "text-[#6B6B73]"
                          }`}
                        >
                          {card.bestFor}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
