"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Palette,
  Plus,
  RefreshCw,
  Shirt,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CORE_COLLECTION_GARMENTS,
  reorderOrderedItems,
  type CoreCollection,
  type CoreColor,
  type CoreGarment,
  type CoreStoreConfig,
  type CoreSwatch,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import { formatInr } from "@/lib/utils";

interface CoreCatalogTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
  initialGarments?: CoreGarment[];
  onSyncCoreGarment?: (
    mode: "create" | "update" | "delete",
    payload: Record<string, unknown>
  ) => Promise<{
    ok: boolean;
    persistedToStudio?: boolean;
    garment?: CoreGarment;
  }>;
}

const CORE_CATEGORIES = [
  "Hoodie",
  "Sweatshirt",
  "Jogger",
  "Tee",
  "Cap",
  "Sock",
  "Zip",
  "Crewneck",
  "Trouser",
  "Long Sleeve",
] as const;

const CORE_IMAGE_PRESETS = [
  { label: "Hoodie — Obsidian", url: "/images/v13-core-hoodie-obsidian.jpg" },
  { label: "Hoodie — Chalk Bone", url: "/images/core/core-hoodie-chalk-bone.jpg" },
  { label: "Hoodie — Sage Stone", url: "/images/core/core-hoodie-sage-stone.jpg" },
  { label: "Hoodie — Crimson Rust", url: "/images/core/core-hoodie-crimson-rust.jpg" },
  { label: "Hoodie — Mineral Slate", url: "/images/v12-core-hoodie-slate.jpg" },
  { label: "Zip Hoodie — Midnight Navy", url: "/images/core/core-zip-midnight-navy.jpg" },
  { label: "Sweatshirt — Chalk Bone", url: "/images/core/core-sweatshirt-chalk-bone.jpg" },
  { label: "Sweatshirt — Warm Sand", url: "/images/v13-core-sweatshirt-sand.jpg" },
  { label: "Jogger — Obsidian", url: "/images/core/core-jogger-obsidian.jpg" },
  { label: "Jogger — Mineral Slate", url: "/images/core/core-jogger-mineral-slate.jpg" },
  { label: "Jogger Set — Espresso", url: "/images/v13-core-jogger-set.jpg" },
  { label: "Studio — Colorways Stack", url: "/images/v12-core-colorways-stack.jpg" },
  { label: "Studio — Campaign Duo", url: "/images/v12-core-campaign-duo.jpg" },
  { label: "Studio — Navy & Rust Duo", url: "/images/v13-core-navy-rust-duo.jpg" },
  { label: "Studio — Swatch Macro", url: "/images/v13-core-8color-macro.jpg" },
] as const;

const BUNDLE_CHIPS = [0, 300, 500, 750, 1000] as const;

export default function CoreCatalogTab({
  draft,
  patchDraft,
  initialGarments,
  onSyncCoreGarment,
}: CoreCatalogTabProps) {
  const coreStore = draft.coreStore;
  const palette = useMemo(
    () => coreStore.palette.slice().sort((a, b) => a.order - b.order),
    [coreStore.palette]
  );
  const collections = useMemo(
    () => coreStore.collections.slice().sort((a, b) => a.order - b.order),
    [coreStore.collections]
  );

  const garments = useMemo<CoreGarment[]>(() => {
    if (Array.isArray(coreStore.garments) && coreStore.garments.length > 0) {
      return coreStore.garments;
    }
    if (Array.isArray(initialGarments) && initialGarments.length > 0) {
      return initialGarments;
    }
    return CORE_COLLECTION_GARMENTS;
  }, [coreStore.garments, initialGarments]);

  const [expandedGarmentId, setExpandedGarmentId] = useState<string | null>(
    null
  );
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [syncingGarmentId, setSyncingGarmentId] = useState<string | null>(null);
  const [newCategoryInput, setNewCategoryInput] = useState("");

  const coreCategories = useMemo(
    () =>
      Array.isArray(coreStore.categories) && coreStore.categories.length > 0
        ? coreStore.categories
        : ["Tee", "Cap", "Sock", "Hoodie", "Sweatshirt", "Jogger"],
    [coreStore.categories]
  );

  const updateCoreStore = (patch: Partial<CoreStoreConfig>) => {
    patchDraft("coreStore", {
      ...coreStore,
      ...patch,
    });
  };

  const handleAddCategory = () => {
    const cleaned = newCategoryInput.trim();
    if (!cleaned) return;
    if (
      coreCategories.some(
        (c) => c.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      setNewCategoryInput("");
      return;
    }
    updateCoreStore({ categories: [...coreCategories, cleaned] });
    setNewCategoryInput("");
  };

  const handleRemoveCategory = (cat: string) => {
    const next = coreCategories.filter(
      (c) => c.toLowerCase() !== cat.toLowerCase()
    );
    updateCoreStore({ categories: next });
  };

  const handleMoveCategory = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= coreCategories.length) return;
    const next = [...coreCategories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateCoreStore({ categories: next });
  };

  // --- Palette handlers ---
  const handleMoveColor = (index: number, delta: -1 | 1) => {
    const item = palette[index];
    if (!item) return;
    const next = reorderOrderedItems(palette, item.id, delta);
    updateCoreStore({ palette: next });
  };

  const handleUpdateColor = (id: string, patch: Partial<CoreColor>) => {
    updateCoreStore({
      palette: palette.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const handleAddColor = () => {
    const idx = palette.length + 1;
    const newColor: CoreColor = {
      id: `tone-${Date.now()}-${idx}`,
      name: `New Tone ${idx}`,
      hex: "#4B4B50",
      active: true,
      order: palette.length,
    };
    updateCoreStore({ palette: [...palette, newColor] });
  };

  const handleRemoveColor = (id: string) => {
    if (palette.length <= 1) return;
    const remaining = palette
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx }));
    updateCoreStore({ palette: remaining });
  };

  const handleSyncPaletteToGarments = () => {
    const activeColors = palette.filter((c) => c.active);
    const sourcePalette = activeColors.length > 0 ? activeColors : palette;
    let addedCount = 0;

    const updated = garments.map((garment) => {
      const existingById = new Map(garment.swatches.map((s) => [s.id, s]));
      const fallbackImg =
        existingById.get(garment.defaultSwatchId)?.imageUrl ||
        garment.swatches[0]?.imageUrl ||
        "/images/v13-core-hoodie-obsidian.jpg";

      const syncedSwatches: CoreSwatch[] = sourcePalette.map((color) => {
        const existing = existingById.get(color.id);
        if (existing) {
          return {
            ...existing,
            name: color.name,
            hex: color.hex,
            ...(color.borderHex ? { borderHex: color.borderHex } : {}),
          };
        }
        addedCount += 1;
        return {
          id: color.id,
          name: color.name,
          hex: color.hex,
          ...(color.borderHex ? { borderHex: color.borderHex } : {}),
          imageUrl: fallbackImg,
          hasDedicatedPhoto: false,
        };
      });

      const defaultStillValid = syncedSwatches.some(
        (s) => s.id === garment.defaultSwatchId
      );

      return {
        ...garment,
        swatches: syncedSwatches,
        defaultSwatchId: defaultStillValid
          ? garment.defaultSwatchId
          : syncedSwatches[0]?.id || garment.defaultSwatchId,
      };
    });

    updateCoreStore({ garments: updated });
    setSyncNotice(
      addedCount > 0
        ? `Synced active palette across ${updated.length} garments (${addedCount} swatch slot${addedCount === 1 ? "" : "s"} added).`
        : `Palette names and hex values synced across ${updated.length} garments.`
    );
  };

  // --- Core Products handlers ---
  const commitGarments = (nextGarments: CoreGarment[]) => {
    updateCoreStore({ garments: nextGarments });
  };

  const handleAddGarment = async () => {
    const nextIndex = garments.length + 1;
    const activeColors = palette.filter((c) => c.active);
    const baseColors = activeColors.length > 0 ? activeColors : palette;
    const fallbackUrl = "/images/v13-core-hoodie-obsidian.jpg";
    const swatches: CoreSwatch[] = baseColors.map((c, idx) => ({
      id: c.id,
      name: c.name,
      hex: c.hex,
      ...(c.borderHex ? { borderHex: c.borderHex } : {}),
      imageUrl: fallbackUrl,
      hasDedicatedPhoto: idx === 0,
    }));

    const newId = `core-kx-${String(Date.now()).slice(-5)}`;
    const newGarment: CoreGarment = {
      _id: newId,
      serialCode: `KX-CORE-${String(nextIndex).padStart(2, "0")}`,
      title: `CORE 440GSM NEW SILHOUETTE ${nextIndex}`,
      category: "Hoodie",
      priceInr: 3400,
      gsmWeight: "440 GSM",
      fabric: "100% Combed Heavyweight French Terry",
      fit: "Structured Boxy Fit · Drop Shoulder",
      description:
        "Heavyweight garment-dyed KNITX Core silhouette milled in India.",
      craftsmanship: [
        "440 GSM combed French terry",
        "Enzyme garment-dyed finish",
        "Pre-shrunk studio construction",
      ],
      sizes: ["S", "M", "L", "XL"],
      productionDays: 5,
      defaultSwatchId: swatches[0]?.id || "washed-obsidian",
      swatches,
      inStock: true,
      season: "winter",
      orderMode: "inherit",
    };

    commitGarments([...garments, newGarment]);
    setExpandedGarmentId(newId);

    if (onSyncCoreGarment) {
      setSyncingGarmentId(newId);
      const res = await onSyncCoreGarment("create", {
        ...newGarment,
        order: nextIndex - 1,
      });
      setSyncingGarmentId(null);
      if (res.ok && res.garment) {
        commitGarments(
          [...garments, newGarment].map((g) =>
            g._id === newId ? res.garment! : g
          )
        );
        setExpandedGarmentId(res.garment._id);
      }
    }
  };

  const handleUpdateGarment = (
    garmentId: string,
    patch: Partial<CoreGarment>
  ) => {
    commitGarments(
      garments.map((g) => (g._id === garmentId ? { ...g, ...patch } : g))
    );
  };

  const handleUpdateGarmentSwatch = (
    garmentId: string,
    swatchId: string,
    patch: Partial<CoreSwatch>
  ) => {
    const target = garments.find((g) => g._id === garmentId);
    if (!target) return;
    handleUpdateGarment(garmentId, {
      swatches: target.swatches.map((s) =>
        s.id === swatchId ? { ...s, ...patch } : s
      ),
    });
  };

  const handleAddSwatchToGarment = (garmentId: string, colorId: string) => {
    const target = garments.find((g) => g._id === garmentId);
    const color = palette.find((c) => c.id === colorId);
    if (!target || !color) return;
    if (target.swatches.some((s) => s.id === colorId)) return;

    const fallbackUrl =
      target.swatches[0]?.imageUrl || "/images/v13-core-hoodie-obsidian.jpg";
    handleUpdateGarment(garmentId, {
      swatches: [
        ...target.swatches,
        {
          id: color.id,
          name: color.name,
          hex: color.hex,
          ...(color.borderHex ? { borderHex: color.borderHex } : {}),
          imageUrl: fallbackUrl,
          hasDedicatedPhoto: false,
        },
      ],
    });
  };

  const handleRemoveGarmentSwatch = (garmentId: string, swatchId: string) => {
    const target = garments.find((g) => g._id === garmentId);
    if (!target || target.swatches.length <= 1) return;
    const remaining = target.swatches.filter((s) => s.id !== swatchId);
    handleUpdateGarment(garmentId, {
      swatches: remaining,
      defaultSwatchId:
        target.defaultSwatchId === swatchId
          ? remaining[0].id
          : target.defaultSwatchId,
    });
  };

  const handleSyncSingleGarmentToSanity = async (garment: CoreGarment) => {
    if (!onSyncCoreGarment) return;
    setSyncingGarmentId(garment._id);
    const res = await onSyncCoreGarment("update", {
      ...garment,
    });
    setSyncingGarmentId(null);
    setSyncNotice(
      res.ok
        ? res.persistedToStudio
          ? `Synced ${garment.title} to Sanity CMS.`
          : `Saved ${garment.title} to storefront config (Sanity write token offline).`
        : `Could not sync ${garment.title}; kept in storefront draft.`
    );
  };

  const handleDeleteGarment = async (garmentId: string) => {
    if (garments.length <= 1) return;
    commitGarments(garments.filter((g) => g._id !== garmentId));
    if (expandedGarmentId === garmentId) {
      setExpandedGarmentId(null);
    }
    if (onSyncCoreGarment) {
      await onSyncCoreGarment("delete", { _id: garmentId });
    }
  };

  // --- Collection handlers ---
  const handleMoveCollection = (index: number, delta: -1 | 1) => {
    const item = collections[index];
    if (!item) return;
    const next = reorderOrderedItems(collections, item.id, delta);
    updateCoreStore({ collections: next });
  };

  const handleUpdateCollection = (
    id: string,
    patch: Partial<CoreCollection>
  ) => {
    updateCoreStore({
      collections: collections.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const handleAddCollection = () => {
    const idx = collections.length + 1;
    const item: CoreCollection = {
      id: `collection-${Date.now()}-${idx}`,
      slug: `core-collection-${idx}`,
      title: `NEW COLLECTION ${idx}`,
      shortTagline: "Heavyweight combed French terry.",
      badge: `0${idx}`,
      coverImageUrl: "/images/v12-core-hoodie-slate.jpg",
      categories: ["Hoodie"],
      featuredOnCoreHero: true,
      status: "live",
      order: collections.length,
    };
    updateCoreStore({ collections: [...collections, item] });
  };

  const handleRemoveCollection = (id: string) => {
    if (collections.length <= 1) return;
    const remaining = collections
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx }));
    updateCoreStore({ collections: remaining });
  };

  return (
    <div id="kx-admin-core-tab" className="space-y-6">
      {/* 1. Core Store Policy */}
      <section className="space-y-5 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Shirt className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                CORE STORE POLICY &amp; ACCESS
              </h2>
              <p className="text-[12px] text-[#666666]">
                Configure standalone Core wardrobe availability, copy, and access mode.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() => updateCoreStore({ enabled: !coreStore.enabled })}
            className={`h-9 cursor-pointer rounded-[2px] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
              coreStore.enabled
                ? "bg-[#000000] text-[#FFFFFF]"
                : "border border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
            }`}
          >
            {coreStore.enabled ? "CORE ENABLED" : "CORE DISABLED"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              CORE STORE TITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.title}
              onChange={(e) => updateCoreStore({ title: e.target.value })}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 text-[13px] font-medium"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              ACCESS MODE
            </label>
            <select
              suppressHydrationWarning
              value={coreStore.accessMode}
              onChange={(e) =>
                updateCoreStore({
                  accessMode: e.target.value as CoreStoreConfig["accessMode"],
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[11px] uppercase"
            >
              <option value="open">Open Public</option>
              <option value="community">Community Waitlist / Signed-In</option>
              <option value="locked">Drop-Admitted Only</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              CORE SUBTITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.subtitle}
              onChange={(e) => updateCoreStore({ subtitle: e.target.value })}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 text-[13px]"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              CATEGORIES (COMMA-SEPARATED)
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.categories.join(", ")}
              onChange={(e) =>
                updateCoreStore({
                  categories: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 text-[13px]"
            />
          </div>
        </div>

        {/* Global Fabric GSM Range + Core Order Mode (Pre-Order vs In-Stock) */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E7] pt-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              GLOBAL FABRIC &amp; GSM RANGE
            </label>
            <input
              id="kx-admin-global-gsm-input"
              type="text"
              suppressHydrationWarning
              value={coreStore.gsmRangeLabel || ""}
              onChange={(e) =>
                updateCoreStore({ gsmRangeLabel: e.target.value })
              }
              placeholder="240–460 GSM"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[12px] font-bold"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              CORE ORDER MODE
            </label>
            <select
              suppressHydrationWarning
              value={coreStore.orderMode || "in_stock"}
              onChange={(e) =>
                updateCoreStore({
                  orderMode: e.target.value as CoreStoreConfig["orderMode"],
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[11px] uppercase"
            >
              <option value="in_stock">In-Stock (Immediate Dispatch)</option>
              <option value="preorder">Pre-Order (Founding Batch)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              PRE-ORDER BADGE TEXT
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.preorderBadgeText || ""}
              onChange={(e) =>
                updateCoreStore({ preorderBadgeText: e.target.value })
              }
              placeholder="PRE-ORDER · FOUNDING BATCH"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[11px] uppercase"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              PRE-ORDER SHIP DATE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.preorderShipDate || ""}
              onChange={(e) =>
                updateCoreStore({ preorderShipDate: e.target.value })
              }
              placeholder="e.g. Jan 18, 2027"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[12px]"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              BATCH CAP (UNITS)
            </label>
            <input
              type="number"
              suppressHydrationWarning
              min={1}
              value={coreStore.preorderBatchCap ?? 100}
              onChange={(e) =>
                updateCoreStore({
                  preorderBatchCap: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[12px] tabular-nums"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              CLAIMED PRE-ORDERS
            </label>
            <input
              type="number"
              suppressHydrationWarning
              min={0}
              value={coreStore.preorderClaimedCount ?? 0}
              onChange={(e) =>
                updateCoreStore({
                  preorderClaimedCount: Math.max(
                    0,
                    Number(e.target.value) || 0
                  ),
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[12px] tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* 2. Set Builder & Complete-the-Set Bundle Card */}
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                SET BUILDER &amp; BUNDLE PRICING
              </h2>
              <p className="text-[12px] text-[#666666]">
                Control the Monochrome Set Builder section on /core and auto-bundle discount in the bag drawer.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() =>
              updateCoreStore({
                setBuilderEnabled: coreStore.setBuilderEnabled === false,
              })
            }
            className={`h-9 cursor-pointer rounded-[2px] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
              coreStore.setBuilderEnabled !== false
                ? "bg-[#000000] text-[#FFFFFF]"
                : "border border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
            }`}
          >
            {coreStore.setBuilderEnabled !== false
              ? "SET BUILDER VISIBLE"
              : "SET BUILDER HIDDEN"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              SET BUILDER HEADLINE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.setBuilderTitle || ""}
              onChange={(e) =>
                updateCoreStore({ setBuilderTitle: e.target.value })
              }
              placeholder="BUILD YOUR MONOCHROME SET"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-syne text-[12px] font-bold uppercase"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              SET BUILDER EYEBROW / SUBTITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.setBuilderSubtitle || ""}
              onChange={(e) =>
                updateCoreStore({ setBuilderSubtitle: e.target.value })
              }
              placeholder="COMPLETE-THE-SET STUDIO · CORE PAIRING"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#FFFFFF] px-3 font-mono text-[11px] uppercase"
            />
          </div>
        </div>

        <div className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                COMPLETE-THE-SET BUNDLE DISCOUNT (INR)
              </span>
              <span className="mt-0.5 block text-[11px] text-[#666666]">
                Applied automatically when a Hoodie/Sweatshirt pairs with a Jogger in Bag. Set ₹0 to disable.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                suppressHydrationWarning
                min={0}
                step={50}
                value={coreStore.bundleDiscountInr}
                onChange={(e) =>
                  updateCoreStore({
                    bundleDiscountInr: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  })
                }
                className="h-9 w-28 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[12px] font-bold tabular-nums"
              />
              {BUNDLE_CHIPS.map((amount) => {
                const active = coreStore.bundleDiscountInr === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      updateCoreStore({ bundleDiscountInr: amount })
                    }
                    className={`h-9 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                      active
                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                        : "border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                    }`}
                  >
                    {amount === 0 ? "₹0 Off" : `₹${amount.toLocaleString("en-IN")} Off`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2B. Editable Core Category Tabs Manager */}
      <section
        id="kx-admin-core-categories"
        className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECF0] pb-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[#111114]" />
            <div>
              <h2 className="text-sm font-semibold text-[#111114]">
                Core Category Tabs ({coreCategories.length})
              </h2>
              <p className="text-xs text-[#6B6B73]">
                Add, remove, or reorder the category filter tabs displayed on /core.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="kx-admin-core-category-input"
              type="text"
              suppressHydrationWarning
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="e.g. Shorts, Jacket..."
              aria-label="New Core category name"
              className="h-9 w-48 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
            />
            <button
              id="kx-admin-core-category-add"
              type="button"
              suppressHydrationWarning
              onClick={handleAddCategory}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A0A0A] px-3.5 text-xs font-medium text-white hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {coreCategories.map((cat, idx) => (
            <div
              key={cat}
              data-category-item={cat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 py-1.5 text-xs font-medium text-[#111114]"
            >
              <span>{cat}</span>
              <div className="ml-1 flex items-center gap-0.5 border-l border-[#E8E8EC] pl-1.5">
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === 0}
                  onClick={() => handleMoveCategory(idx, -1)}
                  aria-label={`Move ${cat} left`}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#6B6B73] hover:bg-white hover:text-[#111114] disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === coreCategories.length - 1}
                  onClick={() => handleMoveCategory(idx, 1)}
                  aria-label={`Move ${cat} right`}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#6B6B73] hover:bg-white hover:text-[#111114] disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => handleRemoveCategory(cat)}
                  aria-label={`Remove ${cat}`}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#6B6B73] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Dynamic Color Palette Editor + Reorder + Sync */}
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Palette className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                CORE PALETTE ({palette.filter((c) => c.active).length} ACTIVE /{" "}
                {palette.length} TOTAL)
              </h2>
              <p className="text-[12px] text-[#666666]">
                Rename, recolor, toggle, or reorder mineral colorways and sync them to Core products.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              suppressHydrationWarning
              onClick={handleSyncPaletteToGarments}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-white px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>SYNC PALETTE COLORS TO ALL CORE PRODUCTS</span>
            </button>

            <button
              type="button"
              suppressHydrationWarning
              onClick={handleAddColor}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ADD COLOR</span>
            </button>
          </div>
        </div>

        {syncNotice ? (
          <div className="flex items-center justify-between gap-2 rounded-[2px] border border-[#000000]/20 bg-[#F8F8F9] px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#000000]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" />
              <span>{syncNotice}</span>
            </span>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setSyncNotice(null)}
              className="cursor-pointer font-bold underline"
            >
              DISMISS
            </button>
          </div>
        ) : null}

        <div className="space-y-2.5">
          {palette.map((color, idx) => (
            <div
              key={color.id}
              className="grid grid-cols-1 items-center gap-3 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3 lg:grid-cols-12"
            >
              <div className="flex items-center gap-2.5 lg:col-span-4">
                <span
                  className="h-6 w-6 shrink-0 rounded-full border"
                  style={{
                    backgroundColor: color.hex,
                    borderColor: color.borderHex || "rgba(0,0,0,0.2)",
                  }}
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={color.name}
                  onChange={(e) =>
                    handleUpdateColor(color.id, { name: e.target.value })
                  }
                  className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px] font-medium"
                />
              </div>

              <div className="flex items-center gap-2 lg:col-span-3">
                <input
                  type="color"
                  suppressHydrationWarning
                  value={color.hex}
                  onChange={(e) =>
                    handleUpdateColor(color.id, { hex: e.target.value })
                  }
                  className="h-9 w-11 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={color.hex}
                  onChange={(e) =>
                    handleUpdateColor(color.id, { hex: e.target.value })
                  }
                  className="h-9 flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[11px] uppercase"
                />
              </div>

              <div className="lg:col-span-2">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={color.borderHex || ""}
                  onChange={(e) =>
                    handleUpdateColor(color.id, {
                      borderHex: e.target.value || undefined,
                    })
                  }
                  placeholder="Border hex (opt)"
                  className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-1.5 lg:col-span-3">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    handleUpdateColor(color.id, { active: !color.active })
                  }
                  className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                    color.active
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#E5E5E7] bg-white text-[#666666]"
                  }`}
                >
                  {color.active ? "ACTIVE" : "HIDDEN"}
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === 0}
                  onClick={() => handleMoveColor(idx, -1)}
                  title="Move up"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={idx === palette.length - 1}
                  onClick={() => handleMoveColor(idx, 1)}
                  title="Move down"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={palette.length <= 1}
                  onClick={() => handleRemoveColor(color.id)}
                  title="Remove color"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Core Products & Per-Color Image Manager */}
      <section
        id="kx-admin-core-products"
        className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Shirt className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                CORE PRODUCTS &amp; PER-COLOR IMAGE MANAGER ({garments.length})
              </h2>
              <p className="text-[12px] text-[#666666]">
                Edit Core garments, pricing, GSM specs, and map dedicated vs shared studio photos for each colorway.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() => void handleAddGarment()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD CORE PRODUCT</span>
          </button>
        </div>

        <div className="space-y-3">
          {garments.map((garment) => {
            const isExpanded = expandedGarmentId === garment._id;
            const defaultSwatch =
              garment.swatches.find((s) => s.id === garment.defaultSwatchId) ||
              garment.swatches[0];
            const dedicatedCount = garment.swatches.filter(
              (s) => s.hasDedicatedPhoto
            ).length;
            const missingPaletteColors = palette.filter(
              (c) => c.active && !garment.swatches.some((s) => s.id === c.id)
            );

            return (
              <div
                key={garment._id}
                className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9]"
              >
                {/* Compact Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    {defaultSwatch ? (
                      <img
                        src={defaultSwatch.imageUrl}
                        alt={garment.title}
                        className="h-14 w-11 shrink-0 border border-[#E5E5E7] bg-white object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                        <span>{garment.serialCode}</span>
                        <span>·</span>
                        <span>{garment.category}</span>
                        <span>·</span>
                        <span>{garment.gsmWeight}</span>
                        <span
                          className={`border px-1.5 py-0.5 text-[9px] font-bold ${
                            garment.inStock
                              ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                              : "border-[#E5E5E7] bg-white text-[#666666]"
                          }`}
                        >
                          {garment.inStock ? "IN STOCK" : "OUT OF STOCK"}
                        </span>
                      </div>
                      <h3 className="mt-0.5 truncate font-syne text-[13px] font-extrabold uppercase text-[#000000]">
                        {garment.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#666666]">
                        <span className="font-bold text-[#000000]">
                          {formatInr(garment.priceInr)}
                        </span>
                        <span>·</span>
                        <span>
                          {garment.swatches.length} COLORS ({dedicatedCount}{" "}
                          DEDICATED)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onSyncCoreGarment ? (
                      <button
                        type="button"
                        suppressHydrationWarning
                        disabled={syncingGarmentId === garment._id}
                        onClick={() => void handleSyncSingleGarmentToSanity(garment)}
                        className="h-8 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[10px] font-semibold uppercase text-[#000000] hover:border-[#000000] disabled:opacity-40"
                      >
                        {syncingGarmentId === garment._id
                          ? "SYNCING..."
                          : "SYNC CMS"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        setExpandedGarmentId(isExpanded ? null : garment._id)
                      }
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-[#000000] bg-[#000000] px-3 font-mono text-[10px] font-semibold uppercase text-[#FFFFFF]"
                    >
                      <span>{isExpanded ? "CLOSE" : "EDIT PRODUCT & PHOTOS"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      disabled={garments.length <= 1}
                      onClick={() => void handleDeleteGarment(garment._id)}
                      title="Delete Core product"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Garment + Per-Color Swatch Matrix */}
                {isExpanded ? (
                  <div className="space-y-5 border-t border-[#E5E5E7] bg-white p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          GARMENT TITLE
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.title}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              title: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-syne text-[12px] font-bold uppercase"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          SERIAL CODE
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.serialCode}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              serialCode: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          CATEGORY
                        </label>
                        <select
                          suppressHydrationWarning
                          value={garment.category}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              category: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                        >
                          {CORE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          PRICE (INR)
                        </label>
                        <input
                          type="number"
                          suppressHydrationWarning
                          min={0}
                          value={garment.priceInr}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              priceInr: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          GSM WEIGHT
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.gsmWeight}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              gsmWeight: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          SIZES (COMMA)
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.sizes.join(", ")}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              sizes: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                        />
                      </div>

                      <div className="flex items-end gap-2">
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() =>
                            handleUpdateGarment(garment._id, {
                              inStock: !garment.inStock,
                            })
                          }
                          className={`h-9 w-full cursor-pointer rounded-[2px] border font-mono text-[10px] font-semibold uppercase ${
                            garment.inStock
                              ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                              : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
                          }`}
                        >
                          {garment.inStock ? "IN STOCK" : "OUT OF STOCK"}
                        </button>
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          SEASON COLLECTION
                        </label>
                        <select
                          suppressHydrationWarning
                          value={garment.season || "winter"}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              season: e.target.value as CoreGarment["season"],
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                        >
                          <option value="summer">Summer (Light)</option>
                          <option value="winter">Winter (Heavyweight)</option>
                          <option value="forever">Forever (All-Season)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          GARMENT ORDER MODE
                        </label>
                        <select
                          suppressHydrationWarning
                          value={garment.orderMode || "inherit"}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              orderMode: e.target.value as CoreGarment["orderMode"],
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                        >
                          <option value="inherit">Inherit Global Core</option>
                          <option value="preorder">Pre-Order</option>
                          <option value="in_stock">In-Stock</option>
                          <option value="sold_out">Sold Out / Allocated</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          FABRIC
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.fabric}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              fabric: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          FIT ARCHITECTURE
                        </label>
                        <input
                          type="text"
                          suppressHydrationWarning
                          value={garment.fit}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              fit: e.target.value,
                            })
                          }
                          className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
                          DESCRIPTION
                        </label>
                        <textarea
                          suppressHydrationWarning
                          rows={2}
                          value={garment.description}
                          onChange={(e) =>
                            handleUpdateGarment(garment._id, {
                              description: e.target.value,
                            })
                          }
                          className="w-full rounded-[2px] border border-[#E5E5E7] bg-white p-2.5 text-[12px]"
                        />
                      </div>
                    </div>

                    {/* Per-Color Swatch Matrix */}
                    <div className="space-y-3 border-t border-[#E5E5E7] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#000000]">
                            PER-COLOR SWATCH IMAGE MATRIX ({garment.swatches.length})
                          </h4>
                          <p className="text-[11px] text-[#666666]">
                            Assign a dedicated photo or studio fallback URL per colorway and choose the default swatch.
                          </p>
                        </div>

                        {missingPaletteColors.length > 0 ? (
                          <select
                            suppressHydrationWarning
                            aria-label="Add palette color to garment"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                handleAddSwatchToGarment(
                                  garment._id,
                                  e.target.value
                                );
                              }
                            }}
                            className="h-8 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[10px] uppercase"
                          >
                            <option value="">+ ADD PALETTE COLOR...</option>
                            {missingPaletteColors.map((col) => (
                              <option key={col.id} value={col.id}>
                                {col.name}
                              </option>
                            ))}
                          </select>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        {garment.swatches.map((swatch) => {
                          const isDefault =
                            garment.defaultSwatchId === swatch.id;
                          return (
                            <div
                              key={swatch.id}
                              className="grid grid-cols-1 items-center gap-2.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-2.5 lg:grid-cols-12"
                            >
                              {/* Thumbnail + Color Name */}
                              <div className="flex items-center gap-2.5 lg:col-span-3">
                                <img
                                  src={swatch.imageUrl}
                                  alt={swatch.name}
                                  className="h-12 w-10 shrink-0 border border-[#E5E5E7] bg-white object-cover"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="h-3 w-3 shrink-0 rounded-full border"
                                      style={{
                                        backgroundColor: swatch.hex,
                                        borderColor:
                                          swatch.borderHex ||
                                          "rgba(0,0,0,0.2)",
                                      }}
                                    />
                                    <span className="truncate font-mono text-[10px] font-bold uppercase">
                                      {swatch.name}
                                    </span>
                                  </div>
                                  <span
                                    className={`mt-1 inline-block border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] ${
                                      swatch.hasDedicatedPhoto
                                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                                        : "border-[#D4D4D8] bg-white text-[#666666]"
                                    }`}
                                  >
                                    {swatch.hasDedicatedPhoto
                                      ? "DEDICATED PHOTO"
                                      : "SHARED STUDIO"}
                                  </span>
                                </div>
                              </div>

                              {/* Image URL + Quick Asset Select */}
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5">
                                <input
                                  type="text"
                                  suppressHydrationWarning
                                  value={swatch.imageUrl}
                                  onChange={(e) =>
                                    handleUpdateGarmentSwatch(
                                      garment._id,
                                      swatch.id,
                                      { imageUrl: e.target.value }
                                    )
                                  }
                                  placeholder="/images/core/..."
                                  className="h-8 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[10px]"
                                />
                                <select
                                  suppressHydrationWarning
                                  aria-label={`Select preset image for ${swatch.name}`}
                                  value={
                                    CORE_IMAGE_PRESETS.some(
                                      (p) => p.url === swatch.imageUrl
                                    )
                                      ? swatch.imageUrl
                                      : ""
                                  }
                                  onChange={(e) => {
                                    if (!e.target.value) return;
                                    handleUpdateGarmentSwatch(
                                      garment._id,
                                      swatch.id,
                                      {
                                        imageUrl: e.target.value,
                                        hasDedicatedPhoto:
                                          e.target.value.includes("/core/") ||
                                          e.target.value.includes("hoodie-") ||
                                          e.target.value.includes("sweatshirt-"),
                                      }
                                    );
                                  }}
                                  className="h-8 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-2 font-mono text-[10px]"
                                >
                                  <option value="">Studio Image Preset...</option>
                                  {CORE_IMAGE_PRESETS.map((preset) => (
                                    <option key={preset.url} value={preset.url}>
                                      {preset.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Toggle Dedicated / Set Default / Delete */}
                              <div className="flex flex-wrap items-center justify-end gap-1.5 lg:col-span-4">
                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  onClick={() =>
                                    handleUpdateGarmentSwatch(
                                      garment._id,
                                      swatch.id,
                                      {
                                        hasDedicatedPhoto:
                                          !swatch.hasDedicatedPhoto,
                                      }
                                    )
                                  }
                                  className={`h-8 cursor-pointer rounded-[2px] border px-2 font-mono text-[9px] font-semibold uppercase ${
                                    swatch.hasDedicatedPhoto
                                      ? "border-[#000000] bg-white text-[#000000]"
                                      : "border-[#E5E5E7] bg-white text-[#666666]"
                                  }`}
                                >
                                  {swatch.hasDedicatedPhoto
                                    ? "MARK SHARED"
                                    : "MARK DEDICATED"}
                                </button>

                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  onClick={() =>
                                    handleUpdateGarment(garment._id, {
                                      defaultSwatchId: swatch.id,
                                    })
                                  }
                                  className={`h-8 cursor-pointer rounded-[2px] border px-2.5 font-mono text-[9px] font-semibold uppercase ${
                                    isDefault
                                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                                      : "border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                                  }`}
                                >
                                  {isDefault ? "DEFAULT" : "SET DEFAULT"}
                                </button>

                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  disabled={garment.swatches.length <= 1}
                                  onClick={() =>
                                    handleRemoveGarmentSwatch(
                                      garment._id,
                                      swatch.id
                                    )
                                  }
                                  title="Remove color from garment"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Core Hero Collection Cards */}
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                CORE HERO COLLECTION CARDS ({collections.length})
              </h2>
              <p className="text-[12px] text-[#666666]">
                Configure the clickable cards inside the Core Hero split layout.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleAddCollection}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD COLLECTION</span>
          </button>
        </div>

        <div className="space-y-3">
          {collections.map((col, idx) => (
            <div
              key={col.id}
              className="space-y-3 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase text-[#666666]">
                    CARD {idx + 1}
                  </span>
                  <span className="font-syne text-[13px] font-extrabold uppercase">
                    {col.title}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      handleUpdateCollection(col.id, {
                        featuredOnCoreHero: !col.featuredOnCoreHero,
                      })
                    }
                    className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                      col.featuredOnCoreHero
                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                        : "border-[#E5E5E7] bg-white text-[#666666]"
                    }`}
                  >
                    {col.featuredOnCoreHero ? "HERO VISIBLE" : "HIDDEN ON HERO"}
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={idx === 0}
                    onClick={() => handleMoveCollection(idx, -1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={idx === collections.length - 1}
                    onClick={() => handleMoveCollection(idx, 1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={collections.length <= 1}
                    onClick={() => handleRemoveCollection(col.id)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-[#666666] hover:border-[#000000] hover:text-[#000000] disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.title}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, { title: e.target.value })
                  }
                  placeholder="Collection Title"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px] font-medium"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.shortTagline}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, {
                      shortTagline: e.target.value,
                    })
                  }
                  placeholder="Short Tagline"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px]"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.badge || ""}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, { badge: e.target.value })
                  }
                  placeholder="Badge (e.g. 01 · HOODIES)"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                />
                <select
                  suppressHydrationWarning
                  value={col.status}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, {
                      status: e.target.value as CoreCollection["status"],
                    })
                  }
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
                >
                  <option value="live">Live</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.coverImageUrl}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, {
                      coverImageUrl: e.target.value,
                    })
                  }
                  placeholder="Cover image URL (/images/...)"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.categories.join(", ")}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, {
                      categories: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Matching categories (Hoodie, Sweatshirt)"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 text-[12px]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
