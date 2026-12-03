"use client";

import React from "react";
import { ArrowDown, ArrowUp, Layers, Palette, Plus, Trash2 } from "lucide-react";
import {
  reorderOrderedItems,
  type CoreAccessMode,
  type CoreCollection,
  type CoreColor,
  type StorefrontConfig,
} from "@/lib/core-catalog";

interface CoreCatalogTabProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
}

export default function CoreCatalogTab({
  draft,
  patchDraft,
}: CoreCatalogTabProps) {
  const { coreStore } = draft;

  const updateCoreStore = (patch: Partial<StorefrontConfig["coreStore"]>) => {
    patchDraft("coreStore", { ...coreStore, ...patch });
  };

  const handleMoveColor = (id: string, dir: -1 | 1) => {
    updateCoreStore({
      palette: reorderOrderedItems(coreStore.palette, id, dir),
    });
  };

  const handleUpdateColor = (id: string, patch: Partial<CoreColor>) => {
    updateCoreStore({
      palette: coreStore.palette.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const handleAddColor = () => {
    const idx = coreStore.palette.length + 1;
    const newColor: CoreColor = {
      id: `core-tone-${Date.now()}`,
      name: `New Tone ${idx}`,
      hex: "#3A3A3D",
      active: true,
      order: coreStore.palette.length,
    };
    updateCoreStore({ palette: [...coreStore.palette, newColor] });
  };

  const handleRemoveColor = (id: string) => {
    if (coreStore.palette.length <= 1) return;
    const remaining = coreStore.palette
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx }));
    updateCoreStore({ palette: remaining });
  };

  const handleMoveCollection = (id: string, dir: -1 | 1) => {
    updateCoreStore({
      collections: reorderOrderedItems(coreStore.collections, id, dir),
    });
  };

  const handleUpdateCollection = (
    id: string,
    patch: Partial<CoreCollection>
  ) => {
    updateCoreStore({
      collections: coreStore.collections.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const handleAddCollection = () => {
    const idx = coreStore.collections.length + 1;
    const slug = `core-collection-${Date.now()}`;
    const next: CoreCollection = {
      id: slug,
      slug,
      title: `CORE COLLECTION ${idx}`,
      shortTagline: "Heavyweight mineral essentials.",
      badge: `0${idx} · CORE`,
      coverImageUrl: "/images/v12-core-hoodie-slate.jpg",
      categories: ["Hoodie", "Sweatshirt"],
      featuredOnCoreHero: true,
      status: "live",
      order: coreStore.collections.length,
    };
    updateCoreStore({ collections: [...coreStore.collections, next] });
  };

  const handleRemoveCollection = (id: string) => {
    if (coreStore.collections.length <= 1) return;
    const remaining = coreStore.collections
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx }));
    updateCoreStore({ collections: remaining });
  };

  return (
    <div id="kx-admin-core-tab" className="space-y-6">
      {/* Core Store Policy & Complete-the-Set Bundle */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] pb-4">
          <div>
            <h2 className="font-syne text-[16px] font-extrabold uppercase tracking-tight">
              {coreStore.title || "KNITX CORE"} · STANDALONE CATALOG
            </h2>
            <p className="text-[12px] text-[#666666]">
              Standalone Hoodies, Sweatshirts, and Joggers managed independently
              from Drops.
            </p>
          </div>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => {
              const next = !coreStore.enabled;
              patchDraft("coreEnabled", next);
              updateCoreStore({ enabled: next });
            }}
            className={`h-9 cursor-pointer rounded-[2px] border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
              coreStore.enabled
                ? "border-black bg-black text-white"
                : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
            }`}
          >
            {coreStore.enabled ? "CORE ENABLED" : "CORE DISABLED"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
              CORE STORE TITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={coreStore.title}
              onChange={(e) => {
                patchDraft("coreTitle", e.target.value);
                updateCoreStore({ title: e.target.value });
              }}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-syne text-[13px] font-bold uppercase"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
              CORE ACCESS MODE
            </label>
            <select
              suppressHydrationWarning
              value={coreStore.accessMode}
              onChange={(e) => {
                const mode = e.target.value as CoreAccessMode;
                patchDraft("coreAccessMode", mode);
                updateCoreStore({ accessMode: mode });
              }}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            >
              <option value="open">Open Public Checkout</option>
              <option value="community">Community Waitlist Accounts</option>
              <option value="locked">Admitted Accounts Only</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
              COMPLETE-THE-SET BUNDLE (INR)
            </label>
            <input
              type="number"
              min={0}
              max={25000}
              suppressHydrationWarning
              value={coreStore.bundleDiscountInr}
              onChange={(e) =>
                updateCoreStore({
                  bundleDiscountInr: Math.max(
                    0,
                    Math.min(25000, Number(e.target.value) || 0)
                  ),
                })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[13px] tabular-nums"
            />
            <p className="mt-1 text-[11px] text-[#666666]">
              Hoodie/Sweatshirt + Jogger set discount (0 disables bundle UI).
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
            CORE SUBTITLE
          </label>
          <textarea
            rows={2}
            suppressHydrationWarning
            value={coreStore.subtitle}
            onChange={(e) => {
              patchDraft("coreSubtitle", e.target.value);
              updateCoreStore({ subtitle: e.target.value });
            }}
            className="w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3 text-[12px]"
          />
        </div>
      </section>

      {/* 8-Color Palette Editor + Reorder */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-3">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#000000]" />
            <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
              CORE PALETTE ({coreStore.palette.length} COLORS)
            </h2>
          </div>
          <button
            type="button"
            suppressHydrationWarning
            onClick={handleAddColor}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD COLOR</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {coreStore.palette.map((color, idx) => (
            <div
              key={color.id}
              className="flex flex-wrap items-center gap-2.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3"
            >
              <span className="w-6 font-mono text-[11px] font-bold text-[#666666]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <input
                type="color"
                suppressHydrationWarning
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(color.hex) ? color.hex : "#161618"
                }
                onChange={(e) =>
                  handleUpdateColor(color.id, {
                    hex: e.target.value.toUpperCase(),
                  })
                }
                className="h-9 w-10 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-white p-0.5"
              />
              <input
                type="text"
                suppressHydrationWarning
                value={color.name}
                onChange={(e) =>
                  handleUpdateColor(color.id, { name: e.target.value })
                }
                className="h-9 min-w-[150px] flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px] font-medium"
              />
              <input
                type="text"
                suppressHydrationWarning
                value={color.hex}
                onChange={(e) =>
                  handleUpdateColor(color.id, { hex: e.target.value })
                }
                className="h-9 w-28 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[12px] uppercase"
              />
              <button
                type="button"
                suppressHydrationWarning
                onClick={() =>
                  handleUpdateColor(color.id, { active: !color.active })
                }
                className={`h-9 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
                  color.active
                    ? "border-black bg-black text-white"
                    : "border-[#E5E5E7] bg-white text-[#666666]"
                }`}
              >
                {color.active ? "ACTIVE" : "PAUSED"}
              </button>
              <button
                type="button"
                suppressHydrationWarning
                disabled={idx === 0}
                onClick={() => handleMoveColor(color.id, -1)}
                aria-label={`Move ${color.name} up`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                suppressHydrationWarning
                disabled={idx === coreStore.palette.length - 1}
                onClick={() => handleMoveColor(color.id, 1)}
                aria-label={`Move ${color.name} down`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                suppressHydrationWarning
                disabled={coreStore.palette.length <= 1}
                onClick={() => handleRemoveColor(color.id)}
                aria-label={`Remove ${color.name}`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-red-600 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Core Hero Collection Cards Editor + Reorder */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#000000]" />
            <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
              CORE HERO COLLECTION CARDS ({coreStore.collections.length})
            </h2>
          </div>
          <button
            type="button"
            suppressHydrationWarning
            onClick={handleAddCollection}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD COLLECTION</span>
          </button>
        </div>

        <div className="space-y-3">
          {coreStore.collections.map((col, idx) => (
            <div
              key={col.id}
              className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase text-[#666666]">
                  #{String(idx + 1).padStart(2, "0")} · {col.id}
                </span>
                <div className="flex flex-wrap items-center gap-2">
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
                        ? "border-black bg-black text-white"
                        : "border-[#E5E5E7] bg-white text-[#666666]"
                    }`}
                  >
                    {col.featuredOnCoreHero ? "ON CORE HERO" : "OFF HERO"}
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={idx === 0}
                    onClick={() => handleMoveCollection(col.id, -1)}
                    aria-label={`Move ${col.title} up`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={idx === coreStore.collections.length - 1}
                    onClick={() => handleMoveCollection(col.id, 1)}
                    aria-label={`Move ${col.title} down`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={coreStore.collections.length <= 1}
                    onClick={() => handleRemoveCollection(col.id)}
                    aria-label={`Remove ${col.title}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.title}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, { title: e.target.value })
                  }
                  placeholder="Collection Title"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-syne text-[12px] font-bold uppercase"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.badge || ""}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, { badge: e.target.value })
                  }
                  placeholder="Badge (e.g. 01 · CORE)"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px] uppercase"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  value={col.coverImageUrl}
                  onChange={(e) =>
                    handleUpdateCollection(col.id, {
                      coverImageUrl: e.target.value,
                    })
                  }
                  placeholder="Cover Image URL"
                  className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[11px]"
                />
              </div>

              <input
                type="text"
                suppressHydrationWarning
                value={col.shortTagline}
                onChange={(e) =>
                  handleUpdateCollection(col.id, {
                    shortTagline: e.target.value,
                  })
                }
                placeholder="Short tagline"
                className="h-9 w-full rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
