"use client";

import React, { useState } from "react";
import { Check, Copy, Eye, Minimize2, X } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { LaunchPhaseId } from "@/lib/core-catalog";

interface FounderPreviewBarProps {
  onExitPreview: () => void;
}

const PHASE_OPTIONS: Array<{
  value: LaunchPhaseId | "public";
  shortLabel: string;
}> = [
  { value: "public", shortLabel: "Public Live" },
  { value: "phase_1_coming_soon", shortLabel: "Phase 1 · Coming Soon" },
  { value: "phase_2_core_preorder", shortLabel: "Phase 2 · Core Pre-Order" },
  { value: "phase_3_core_live", shortLabel: "Phase 3 · Core Live" },
  { value: "phase_4_prive_glimpses", shortLabel: "Phase 4 · Privé Glimpses" },
  { value: "phase_5_prive_live", shortLabel: "Phase 5 · Privé Live" },
];

export default function FounderPreviewBar({
  onExitPreview,
}: FounderPreviewBarProps) {
  const { rawConfig, previewPhaseOverride, setPreviewPhaseOverride } =
    useStorefrontConfig();
  const [copied, setCopied] = useState(false);
  const [minimized, setMinimized] = useState(false);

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

  if (minimized) {
    return (
      <button
        id="kx-founder-preview-bar"
        type="button"
        suppressHydrationWarning
        onClick={() => setMinimized(false)}
        aria-label="Expand Founder Preview toolbar"
        className="fixed right-4 bottom-4 z-[65] inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#C9A96E]/45 bg-[#0A0A0D]/90 px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5F0E8] shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-transform hover:scale-105"
      >
        <span className="h-2 w-2 rounded-full bg-[#C9A96E]" />
        <span>Preview</span>
      </button>
    );
  }

  return (
    <div
      id="kx-founder-preview-bar"
      role="region"
      aria-label="Founder preview toolbar"
      className="fixed bottom-4 left-1/2 z-[65] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0D]/88 px-2.5 py-1.5 text-[#F5F0E8] shadow-[0_16px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2 sm:px-3"
    >
      <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-[#C9A96E]/18 px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#C9A96E]">
        <Eye className="h-3 w-3" />
        <span className="hidden sm:inline">Preview</span>
      </span>

      <select
        suppressHydrationWarning
        aria-label="Preview launch phase"
        value={activeValue}
        onChange={(e) => {
          const val = e.target.value as LaunchPhaseId | "public";
          setPreviewPhaseOverride(val === "public" ? null : val);
        }}
        className="h-7 max-w-[165px] cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-2.5 font-mono text-[10px] font-medium text-[#F5F0E8] focus:border-[#C9A96E] focus:outline-none sm:max-w-[205px]"
      >
        {PHASE_OPTIONS.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[#0A0A0D] text-[#F5F0E8]"
          >
            {opt.shortLabel}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1 border-l border-white/12 pl-1.5">
        <button
          type="button"
          suppressHydrationWarning
          onClick={() => void handleCopyPreviewLink()}
          title={copied ? "Preview URL Copied" : "Copy secret preview URL"}
          aria-label="Copy secret preview URL"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-[#C9A96E]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#C9A96E]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={() => setMinimized(true)}
          title="Minimize preview bar"
          aria-label="Minimize preview bar"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Minimize2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={onExitPreview}
          title="Exit founder preview"
          aria-label="Exit founder preview"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-red-500/20 hover:text-red-300"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
