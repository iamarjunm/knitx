"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Gift, Plus, RefreshCw, Tag, Trash2 } from "lucide-react";
import {
  buildLeadsCsv,
  type LeadRecord,
  type OfferGameType,
  type OfferRewardTier,
  type StorefrontConfig,
} from "@/lib/core-catalog";

interface OffersGamesTabProps {
  draft: StorefrontConfig;
  adminCode: string;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
}

const GAME_STYLE_OPTIONS: Array<{ value: OfferGameType; label: string }> = [
  { value: "vault_scratch", label: "Core Scratch Card" },
  { value: "mystery_tile", label: "3-Tile Mystery Unlock" },
  { value: "color_spin", label: "Color Wheel Spin" },
];

export default function OffersGamesTab({
  draft,
  adminCode,
  patchDraft,
}: OffersGamesTabProps) {
  const { engagement } = draft;
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const updateEngagement = (patch: Partial<StorefrontConfig["engagement"]>) => {
    patchDraft("engagement", { ...engagement, ...patch });
  };

  const fetchLeads = useCallback(async () => {
    if (!adminCode) return;
    setLoadingLeads(true);
    try {
      const res = await fetch("/api/leads", {
        method: "GET",
        headers: { "x-knitx-admin-code": adminCode },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        leads?: LeadRecord[];
      };
      if (res.ok && Array.isArray(data.leads)) {
        setLeads(data.leads);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoadingLeads(false);
    }
  }, [adminCode]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  const handleUpdateReward = (id: string, patch: Partial<OfferRewardTier>) => {
    updateEngagement({
      rewards: engagement.rewards.map((r) =>
        r.id === id ? { ...r, ...patch } : r
      ),
    });
  };

  const handleAddReward = () => {
    const next: OfferRewardTier = {
      id: `perk-${Date.now()}`,
      label: "NEW LAUNCH PERK",
      codePrefix: "KXPERK",
      discountType: "flat_inr",
      discountValue: 250,
      weight: 20,
      active: true,
    };
    updateEngagement({ rewards: [...engagement.rewards, next] });
  };

  const handleRemoveReward = (id: string) => {
    if (engagement.rewards.length <= 1) return;
    updateEngagement({
      rewards: engagement.rewards.filter((r) => r.id !== id),
    });
  };

  const handleExportLeadsCsv = () => {
    const csv = buildLeadsCsv(leads);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `knitx-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div id="kx-admin-offers-tab" className="space-y-6">
      {/* Promo Banner Controls */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-3">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#000000]" />
            <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
              PROMO ANNOUNCEMENT BAR
            </h2>
          </div>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() =>
              updateEngagement({
                promoBannerEnabled: !engagement.promoBannerEnabled,
              })
            }
            className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-semibold uppercase ${
              engagement.promoBannerEnabled
                ? "border-black bg-black text-white"
                : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
            }`}
          >
            {engagement.promoBannerEnabled ? "ENABLED" : "DISABLED"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              PROMO BANNER TEXT
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={engagement.promoBannerText}
              onChange={(e) =>
                updateEngagement({ promoBannerText: e.target.value })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              OPTIONAL PROMO CODE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={engagement.promoCode || ""}
              onChange={(e) =>
                updateEngagement({ promoCode: e.target.value.toUpperCase() })
              }
              placeholder="KXCORE500"
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px] uppercase"
            />
          </div>
        </div>
      </section>

      {/* Disabled-by-Default Offer Mini-Game Controls */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-[#000000]" />
            <div>
              <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                INTERACTIVE OFFER MINI-GAME
              </h2>
              <p className="text-[12px] text-[#666666]">
                Disabled by default. Enable to display the perk widget on Core
                or Coming Soon gates.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() =>
              updateEngagement({
                gameEnabled: !engagement.gameEnabled,
                gameType:
                  !engagement.gameEnabled && engagement.gameType === "none"
                    ? "vault_scratch"
                    : engagement.gameType,
              })
            }
            className={`h-9 cursor-pointer rounded-[2px] border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
              engagement.gameEnabled
                ? "border-black bg-black text-white"
                : "border-[#E5E5E7] bg-[#F8F8F9] text-[#666666]"
            }`}
          >
            {engagement.gameEnabled ? "GAME ENABLED" : "DISABLED BY DEFAULT"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              MINI-GAME STYLE
            </label>
            <select
              suppressHydrationWarning
              value={engagement.gameType}
              onChange={(e) =>
                updateEngagement({ gameType: e.target.value as OfferGameType })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[12px]"
            >
              {GAME_STYLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              WIDGET TITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={engagement.gameTitle}
              onChange={(e) => updateEngagement({ gameTitle: e.target.value })}
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-syne text-[12px] font-bold uppercase"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              WIDGET SUBTITLE
            </label>
            <input
              type="text"
              suppressHydrationWarning
              value={engagement.gameSubtitle}
              onChange={(e) =>
                updateEngagement({ gameSubtitle: e.target.value })
              }
              className="h-10 w-full rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 text-[12px]"
            />
          </div>
        </div>

        {/* Reward Tiers */}
        <div className="space-y-3 border-t border-[#E5E5E7] pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
              REWARD TIERS ({engagement.rewards.length})
            </span>
            <button
              type="button"
              suppressHydrationWarning
              onClick={handleAddReward}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] bg-[#000000] px-3 font-mono text-[10px] font-bold uppercase text-white"
            >
              <Plus className="h-3 w-3" />
              <span>ADD TIER</span>
            </button>
          </div>

          {engagement.rewards.map((reward) => (
            <div
              key={reward.id}
              className="flex flex-wrap items-center gap-2.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-3"
            >
              <input
                type="text"
                suppressHydrationWarning
                value={reward.label}
                onChange={(e) =>
                  handleUpdateReward(reward.id, { label: e.target.value })
                }
                placeholder="Label"
                className="h-9 min-w-[160px] flex-1 rounded-[2px] border border-[#E5E5E7] bg-white px-3 text-[12px] font-medium"
              />
              <input
                type="text"
                suppressHydrationWarning
                value={reward.codePrefix}
                onChange={(e) =>
                  handleUpdateReward(reward.id, {
                    codePrefix: e.target.value.toUpperCase(),
                  })
                }
                placeholder="Prefix"
                className="h-9 w-24 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px] uppercase"
              />
              <select
                suppressHydrationWarning
                value={reward.discountType}
                onChange={(e) =>
                  handleUpdateReward(reward.id, {
                    discountType: e.target
                      .value as OfferRewardTier["discountType"],
                  })
                }
                className="h-9 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
              >
                <option value="flat_inr">Flat ₹</option>
                <option value="percent">% Off</option>
                <option value="free_shipping">Free Shipping</option>
                <option value="early_access">Early Access</option>
              </select>
              <input
                type="number"
                min={0}
                suppressHydrationWarning
                value={reward.discountValue}
                onChange={(e) =>
                  handleUpdateReward(reward.id, {
                    discountValue: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-9 w-20 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[11px]"
              />
              <button
                type="button"
                suppressHydrationWarning
                onClick={() =>
                  handleUpdateReward(reward.id, { active: !reward.active })
                }
                className={`h-9 cursor-pointer rounded-[2px] border px-2.5 font-mono text-[10px] uppercase ${
                  reward.active
                    ? "border-black bg-black text-white"
                    : "border-[#E5E5E7] bg-white text-[#666666]"
                }`}
              >
                {reward.active ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                suppressHydrationWarning
                disabled={engagement.rewards.length <= 1}
                onClick={() => handleRemoveReward(reward.id)}
                aria-label={`Remove ${reward.label}`}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#E5E5E7] bg-white text-red-600 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Email Leads Capture & CSV Export */}
      <section className="rounded-[3px] border border-[#E5E5E7] bg-[#FFFFFF] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div>
            <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
              CAPTURED LEADS ({leads.length})
            </h2>
            <p className="text-[12px] text-[#666666]">
              Emails captured from Coming Soon gates and Offer Mini-Games.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              suppressHydrationWarning
              disabled={loadingLeads}
              onClick={() => void fetchLeads()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[10px] font-semibold uppercase"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingLeads ? "animate-spin" : ""}`}
              />
              <span>REFRESH</span>
            </button>
            <button
              id="kx-admin-leads-export-btn"
              type="button"
              suppressHydrationWarning
              onClick={handleExportLeadsCsv}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>EXPORT LEADS CSV</span>
            </button>
          </div>
        </div>

        {leads.length === 0 ? (
          <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
            NO LEADS CAPTURED IN CURRENT SESSION YET
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b border-[#E5E5E7] text-[#666666] uppercase">
                  <th className="py-2 pr-3">EMAIL</th>
                  <th className="py-2 px-3">SOURCE</th>
                  <th className="py-2 px-3">PAGE</th>
                  <th className="py-2 px-3">REWARD</th>
                  <th className="py-2 pl-3">CAPTURED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7]">
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td className="py-2 pr-3 font-semibold text-[#000000]">
                      {lead.email}
                    </td>
                    <td className="py-2 px-3 text-[#666666]">{lead.source}</td>
                    <td className="py-2 px-3 text-[#666666]">
                      {lead.pageKey || "—"}
                    </td>
                    <td className="py-2 px-3 text-[#000000]">
                      {lead.rewardCode || "—"}
                    </td>
                    <td className="py-2 pl-3 text-[#666666]">
                      {lead.createdAt.slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
