"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Gift, Sparkles } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import type { ManagedPageKey } from "@/lib/core-catalog";
import { cn } from "@/lib/utils";

interface OfferGameWidgetProps {
  pageKey?: ManagedPageKey;
  source?: string;
  className?: string;
  darkSurface?: boolean;
  forceMount?: boolean;
}

interface ClaimApiResponse {
  ok?: boolean;
  code?: string;
  reward?: {
    id?: string;
    label?: string;
    discountType?: string;
    discountValue?: number;
  };
  alreadyClaimed?: boolean;
  error?: string;
}

const GAME_LABELS = {
  vault_scratch: "CORE SCRATCH CARD",
  mystery_tile: "3-TILE MYSTERY UNLOCK",
  color_spin: "COLOR WHEEL SPIN",
} as const;

export default function OfferGameWidget({
  pageKey = "core",
  source = "core_game",
  className,
  darkSurface = false,
  forceMount = false,
}: OfferGameWidgetProps) {
  const { config, resolvedPalette: themePalette } = useStorefrontConfig();
  const { engagement, coreStore } = config;
  const resolvedPalette = darkSurface
    ? {
        bg: "#070709",
        surface: "#111114",
        ink: "#F5F0E8",
        muted: "#9D9589",
        accent: "#C9A96E",
        accentForeground: "#070709",
        border: "rgba(201, 169, 110, 0.32)",
      }
    : themePalette;

  const [email, setEmail] = useState("");
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [claimedCode, setClaimedCode] = useState<string | null>(null);
  const [claimedLabel, setClaimedLabel] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activePalette = useMemo(() => {
    const active = coreStore.palette.filter((c) => c.active);
    return active.length > 0 ? active : coreStore.palette;
  }, [coreStore.palette]);

  const wheelGradient = useMemo(() => {
    if (activePalette.length === 0) {
      return "conic-gradient(#161618 0deg 360deg)";
    }
    const slice = 360 / activePalette.length;
    const stops = activePalette.map((color, idx) => {
      const start = (idx * slice).toFixed(2);
      const end = ((idx + 1) * slice).toFixed(2);
      return `${color.hex} ${start}deg ${end}deg`;
    });
    return `conic-gradient(${stops.join(", ")})`;
  }, [activePalette]);

  // Only mount when explicitly enabled by admin (or forced inside launch modal)
  if (
    (!forceMount && !engagement.gameEnabled) ||
    engagement.gameType === "none"
  ) {
    return null;
  }

  const gameType = engagement.gameType;
  const gameModeLabel =
    GAME_LABELS[gameType as keyof typeof GAME_LABELS] || "CORE PERK";

  const handlePlay = async (tileIndex?: number) => {
    if (submitting || spinning || claimedCode) return;
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (engagement.requireEmailToPlay && !trimmedEmail) {
      setErrorMsg("Enter your email address to unlock your perk.");
      return;
    }

    if (typeof tileIndex === "number") {
      setSelectedTile(tileIndex);
    }

    if (gameType === "color_spin") {
      setSpinning(true);
      setWheelDeg((prev) => prev + 1080 + 135);
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/offers/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          gameType,
          source,
          pageKey,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as ClaimApiResponse;
      if (!res.ok || !data.ok || !data.code) {
        setErrorMsg(
          data.error || "Unable to unlock a perk right now. Please try again."
        );
        return;
      }

      if (gameType === "color_spin") {
        await new Promise((resolve) => window.setTimeout(resolve, 750));
      }

      setClaimedCode(data.code);
      setClaimedLabel(data.reward?.label || "CORE LAUNCH PERK");
    } catch {
      setErrorMsg("Network error while claiming your offer. Please try again.");
    } finally {
      setSpinning(false);
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!claimedCode || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(claimedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      id="kx-offer-widget"
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className={cn("border p-5 sm:p-7", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <Gift
            style={{ color: resolvedPalette.accent }}
            className="h-4 w-4 shrink-0"
          />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">
            {gameModeLabel}
          </span>
        </div>
        <span
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
            color: resolvedPalette.muted,
          }}
          className="border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em]"
        >
          1 PER EMAIL
        </span>
      </div>

      <h3 className="mt-3 font-syne text-xl font-extrabold uppercase tracking-[-0.02em] sm:text-2xl">
        {engagement.gameTitle || "UNLOCK YOUR CORE PERK"}
      </h3>
      {engagement.gameSubtitle ? (
        <p
          style={{ color: resolvedPalette.muted }}
          className="mt-1.5 text-xs leading-relaxed sm:text-sm"
        >
          {engagement.gameSubtitle}
        </p>
      ) : null}

      {/* Email input */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          id="kx-offer-email-input"
          type="email"
          suppressHydrationWarning
          value={email}
          disabled={Boolean(claimedCode)}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder={
            engagement.requireEmailToPlay
              ? "you@domain.com"
              : "Email (optional for copy)"
          }
          aria-label="Email address to claim launch offer"
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
            color: resolvedPalette.ink,
          }}
          className="min-h-[44px] flex-1 border px-3.5 font-sans text-sm focus:outline-none disabled:opacity-65"
        />
        <button
          id="kx-offer-play-btn"
          type="button"
          suppressHydrationWarning
          disabled={submitting || spinning || Boolean(claimedCode)}
          onClick={() => void handlePlay()}
          style={{
            backgroundColor: resolvedPalette.accent,
            color: resolvedPalette.accentForeground,
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {claimedCode
              ? "PERK UNLOCKED"
              : submitting
                ? "UNLOCKING..."
                : gameType === "color_spin"
                  ? "SPIN WHEEL"
                  : gameType === "mystery_tile"
                    ? "REVEAL TILE"
                    : "SCRATCH & REVEAL"}
          </span>
        </button>
      </div>

      {/* Style-specific interactive surface */}
      {gameType === "mystery_tile" ? (
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[0, 1, 2].map((idx) => {
            const picked = selectedTile === idx;
            const revealed = Boolean(claimedCode) && picked;
            return (
              <button
                key={idx}
                type="button"
                suppressHydrationWarning
                disabled={submitting || Boolean(claimedCode)}
                onClick={() => void handlePlay(idx)}
                style={{
                  backgroundColor: revealed
                    ? resolvedPalette.ink
                    : resolvedPalette.bg,
                  borderColor: picked
                    ? resolvedPalette.accent
                    : resolvedPalette.border,
                  color: revealed ? resolvedPalette.bg : resolvedPalette.ink,
                }}
                className="flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 border p-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-transform hover:scale-[1.01] disabled:cursor-default"
              >
                <span>0{idx + 1}</span>
                <span className="text-[9px] opacity-70">
                  {revealed ? "UNLOCKED" : "TAP TILE"}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {gameType === "color_spin" ? (
        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <div
              aria-hidden="true"
              style={{
                background: wheelGradient,
                transform: `rotate(${wheelDeg}deg)`,
                borderColor: resolvedPalette.border,
              }}
              className="h-24 w-24 rounded-full border transition-transform duration-700 ease-out"
            />
            <span
              aria-hidden="true"
              style={{
                backgroundColor: resolvedPalette.bg,
                borderColor: resolvedPalette.ink,
              }}
              className="absolute h-6 w-6 rounded-full border-2"
            />
          </div>
          <p
            style={{ color: resolvedPalette.muted }}
            className="text-center font-mono text-[10px] uppercase tracking-[0.14em] sm:text-left"
          >
            SPIN THE {activePalette.length}-COLOR CORE PALETTE WHEEL TO REVEAL YOUR CODE.
          </p>
        </div>
      ) : null}

      {gameType === "vault_scratch" && !claimedCode ? (
        <button
          type="button"
          suppressHydrationWarning
          disabled={submitting}
          onClick={() => void handlePlay()}
          style={{
            borderColor: resolvedPalette.border,
            backgroundColor: resolvedPalette.bg,
            color: resolvedPalette.muted,
          }}
          className="mt-4 flex min-h-[64px] w-full cursor-pointer items-center justify-center border border-dashed px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-opacity hover:opacity-80"
        >
          TAP TO SCRATCH FOIL LAYER &amp; REVEAL CORE OFFER
        </button>
      ) : null}

      {errorMsg ? (
        <p
          style={{ color: resolvedPalette.accent }}
          className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em]"
        >
          {errorMsg}
        </p>
      ) : null}

      {/* Escaped Reward Code Output */}
      <div
        id="kx-offer-code-output"
        aria-live="polite"
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: claimedCode
            ? resolvedPalette.accent
            : resolvedPalette.border,
        }}
        className={cn(
          "mt-4 border px-4 py-3",
          claimedCode ? "block" : "hidden"
        )}
      >
        {claimedCode ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[9px] uppercase tracking-[0.18em]"
              >
                {claimedLabel || "CORE LAUNCH PERK"}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold tracking-[0.14em] uppercase">
                {claimedCode}
              </p>
            </div>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => void handleCopyCode()}
              style={{
                borderColor: resolvedPalette.border,
                color: resolvedPalette.ink,
              }}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>COPY CODE</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
