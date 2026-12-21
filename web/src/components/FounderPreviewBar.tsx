"use client";

import React, { useState } from "react";
import { Check, Copy, Eye, X } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { LaunchPhaseId } from "@/lib/core-catalog";

interface FounderPreviewBarProps {
  onExitPreview: () => void;
}

const PHASE_OPTIONS: Array<{
  value: LaunchPhaseId | "public";
  shortLabel: string;
}> = [
  { value: "public", shortLabel: "Public" },
  { value: "phase_1_coming_soon", shortLabel: "Phase 1: Coming Soon" },
  { value: "phase_2_core_preorder", shortLabel: "Phase 2: Core Pre-Order" },
  { value: "phase_3_core_live", shortLabel: "Phase 3: Core Live" },
  { value: "phase_4_prive_glimpses", shortLabel: "Phase 4: Privé Glimpses" },
  { value: "phase_5_prive_live", shortLabel: "Phase 5: Privé Live" },
];

export default function FounderPreviewBar({
  onExitPreview,
}: FounderPreviewBarProps) {
  const { rawConfig, previewPhaseOverride, setPreviewPhaseOverride } =
    useStorefrontConfig();
  const [copied, setCopied] = useState(false);

  const activeValue = previewPhaseOverride || "public";
  const previewCode =
    rawConfig.previewAccess?.previewCode?.trim() || "KNITX-PREVIEW";

  const handleCopyPreviewLink = async () => {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    try {
      const origin = window.location.origin;
      const url = `${origin}/?preview=${encodeURIComponent(previewCode)}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      id="kx-founder-preview-bar"
      role="region"
      aria-label="Founder preview switcher"
      className="fixed right-3 bottom-3 left-3 z-[65] mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2.5 border border-[#C9A96E]/45 bg-[#070709]/95 px-3.5 py-2.5 text-[#F5F0E8] shadow-2xl backdrop-blur-md sm:left-auto"
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 items-center gap-1.5 bg-[#C9A96E] px-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#070709]">
          <Eye className="h-3 w-3" />
          <span>FOUNDER PREVIEW</span>
        </span>
      </div>

      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        <select
          suppressHydrationWarning
          aria-label="Preview launch phase"
          value={activeValue}
          onChange={(e) => {
            const val = e.target.value as LaunchPhaseId | "public";
            setPreviewPhaseOverride(val === "public" ? null : val);
          }}
          className="h-8 min-w-[180px] cursor-pointer border border-white/20 bg-[#111114] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F5F0E8] focus:border-[#C9A96E] focus:outline-none"
        >
          {PHASE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.shortLabel}
            </option>
          ))}
        </select>

        <button
          type="button"
          suppressHydrationWarning
          onClick={() => void handleCopyPreviewLink()}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-white/20 bg-[#111114] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/85 transition-colors hover:border-[#C9A96E] hover:text-[#C9A96E]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#C9A96E]" />
              <span>COPIED</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>COPY PREVIEW LINK</span>
            </>
          )}
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={onExitPreview}
          className="inline-flex h-8 cursor-pointer items-center gap-1 border border-white/20 px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white hover:text-white"
        >
          <X className="h-3 w-3" />
          <span>EXIT PREVIEW</span>
        </button>
      </div>
    </div>
  );
}
