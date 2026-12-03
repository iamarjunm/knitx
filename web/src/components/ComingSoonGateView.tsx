"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, KeyRound, Sparkles } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import OfferGameWidget from "@/components/OfferGameWidget";
import type { ComingSoonGate, ManagedPageKey } from "@/lib/core-catalog";

interface ComingSoonGateViewProps {
  gate: ComingSoonGate;
  pageKey: ManagedPageKey;
  onBypassGranted?: () => void;
}

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdownParts(launchDateIso?: string): CountdownParts | null {
  if (!launchDateIso || !launchDateIso.trim()) return null;
  const target = Date.parse(launchDateIso);
  if (!Number.isFinite(target)) return null;
  const diffSec = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days: pad(Math.floor(diffSec / 86400)),
    hours: pad(Math.floor((diffSec % 86400) / 3600)),
    minutes: pad(Math.floor((diffSec % 3600) / 60)),
    seconds: pad(diffSec % 60),
  };
}

export default function ComingSoonGateView({
  gate,
  pageKey,
  onBypassGranted,
}: ComingSoonGateViewProps) {
  const { config, resolvedPalette } = useStorefrontConfig();
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showPasscodeBox, setShowPasscodeBox] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  const isDated =
    gate.status === "coming_soon_dated" &&
    Boolean(gate.launchDate && gate.launchDate.trim().length > 0 && Number.isFinite(Date.parse(gate.launchDate)));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !isDated) {
      setCountdown(null);
      return;
    }
    const tick = () => setCountdown(computeCountdownParts(gate.launchDate));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [mounted, isDated, gate.launchDate]);

  const coreIsLive =
    config.siteAccess.pages.core.status === "live" &&
    !config.siteAccess.siteWideComingSoon &&
    pageKey !== "core";

  const submitIsLive =
    config.siteAccess.pages.submit.status === "live" &&
    !config.siteAccess.siteWideComingSoon &&
    pageKey !== "submit";

  const sourceKey = useMemo(
    () => (pageKey === "home" ? "site_gate" : `page_${pageKey}`),
    [pageKey]
  );

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedMsg(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg("Enter your email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: sourceKey,
          pageKey,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        alreadyRegistered?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Unable to register your email right now.");
      } else {
        setSubmittedMsg(
          data.alreadyRegistered
            ? "You are already on the priority notice list."
            : "You are on the list. We will notify you first."
        );
        setEmail("");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError(null);
    const candidate = passcodeInput.trim().toUpperCase();
    const expectedMaster = (config.masterAccessCode || "KNITX-001")
      .trim()
      .toUpperCase();
    const expectedCore = (config.coreAccessCode || "KNITX-CORE")
      .trim()
      .toUpperCase();

    if (candidate.length === 0) {
      setPasscodeError("Enter an early-access passcode.");
      return;
    }

    if (
      candidate === expectedMaster ||
      candidate === expectedCore
    ) {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("knitx_gate_bypass_v2", "1");
      }
      onBypassGranted?.();
      return;
    }

    setPasscodeError("Invalid early-access passcode.");
  };

  return (
    <section
      id="kx-coming-soon-gate"
      data-page-key={pageKey}
      style={{
        backgroundColor: resolvedPalette.bg,
        color: resolvedPalette.ink,
      }}
      className="kx-surface-texture flex min-h-[78vh] w-full items-center justify-center px-4 py-16 sm:px-8 sm:py-24"
    >
      <div
        style={{
          backgroundColor: resolvedPalette.surface,
          borderColor: resolvedPalette.border,
        }}
        className="kx-card w-full max-w-2xl border p-6 sm:p-12"
      >
        {/* Eyebrow & Status Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: resolvedPalette.accent }}
              className="h-2 w-2 shrink-0"
            />
            <span
              style={{ color: resolvedPalette.muted }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
            >
              {gate.eyebrow || `${config.brandName} · COMING SOON`}
            </span>
          </div>

          <span
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
              color: resolvedPalette.ink,
            }}
            className="border px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em]"
          >
            {isDated ? "SCHEDULED OPENING" : "COMING SOON"}
          </span>
        </div>

        {/* Concise Architectural Heading */}
        <h1 className="kx-display mt-5 font-poster text-4xl leading-[0.94] uppercase break-words sm:text-6xl">
          {gate.headline || "COMING SOON"}
        </h1>

        {gate.subline ? (
          <p
            style={{ color: resolvedPalette.muted }}
            className="mt-3.5 max-w-xl text-sm leading-relaxed sm:text-base"
          >
            {gate.subline}
          </p>
        ) : null}

        {/* Dated Countdown OR Clean Undated Strip */}
        {isDated ? (
          <div
            id="kx-gate-countdown"
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
            }}
            className="mt-7 grid grid-cols-4 gap-2 border p-4 text-center sm:gap-3 sm:p-5"
          >
            {[
              { label: "DAYS", val: mounted && countdown ? countdown.days : "--" },
              { label: "HRS", val: mounted && countdown ? countdown.hours : "--" },
              { label: "MIN", val: mounted && countdown ? countdown.minutes : "--" },
              { label: "SEC", val: mounted && countdown ? countdown.seconds : "--" },
            ].map((cell) => (
              <div key={cell.label}>
                <div className="font-mono text-2xl font-bold tracking-[0.08em] tabular-nums sm:text-3xl">
                  {cell.val}
                </div>
                <div
                  style={{ color: resolvedPalette.muted }}
                  className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em]"
                >
                  {cell.label}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
              color: resolvedPalette.muted,
            }}
            className="mt-6 flex items-center gap-2.5 border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            <Sparkles
              style={{ color: resolvedPalette.accent }}
              className="h-3.5 w-3.5 shrink-0"
            />
            <span>RELEASE DATE UNANNOUNCED · PRIORITY NOTICE OPEN</span>
          </div>
        )}

        {/* Email Notification Capture */}
        {gate.showEmailSignup ? (
          <form
            id="kx-gate-email-form"
            onSubmit={handleLeadSubmit}
            className="mt-7 space-y-2.5"
            noValidate
          >
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="kx-gate-email-input"
                type="email"
                suppressHydrationWarning
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                aria-label="Email address for early notice"
                style={{
                  backgroundColor: resolvedPalette.bg,
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.ink,
                }}
                className="min-h-[46px] flex-1 border px-4 font-sans text-sm focus:outline-none"
              />
              <button
                id="kx-gate-email-submit"
                type="submit"
                suppressHydrationWarning
                disabled={submitting}
                style={{
                  backgroundColor: resolvedPalette.ink,
                  color: resolvedPalette.bg,
                }}
                className="kx-btn-primary inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <span>{submitting ? "SAVING..." : "NOTIFY ME"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {submittedMsg || errorMsg ? (
              <p
                id="kx-gate-status"
                aria-live="polite"
                style={{ color: errorMsg ? resolvedPalette.accent : undefined }}
                className={
                  errorMsg
                    ? "font-mono text-[10px] uppercase tracking-[0.16em]"
                    : "inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-700"
                }
              >
                {submittedMsg ? <Check className="h-3.5 w-3.5" /> : null}
                <span>{errorMsg || submittedMsg}</span>
              </p>
            ) : null}
          </form>
        ) : null}

        {/* Optional Offer Mini-Game (only renders when admin enabled & gate allows) */}
        {gate.showOfferWidget && config.engagement.gameEnabled ? (
          <div className="mt-7">
            <OfferGameWidget pageKey={pageKey} source={sourceKey} />
          </div>
        ) : null}

        {/* Primary Storefront Navigation Links + Optional Early Passcode Bypass */}
        <div
          style={{ borderColor: resolvedPalette.border }}
          className="mt-8 flex flex-col gap-4 border-t pt-6"
        >
          {coreIsLive || submitIsLive ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {coreIsLive ? (
                <Link
                  href="/core"
                  style={{
                    backgroundColor: resolvedPalette.ink,
                    color: resolvedPalette.bg,
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85"
                >
                  <span>SHOP {config.coreTitle || "KNITX CORE"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}

              {submitIsLive ? (
                <Link
                  href="/submit"
                  style={{
                    borderColor: resolvedPalette.border,
                    color: resolvedPalette.ink,
                  }}
                  className="inline-flex min-h-[42px] items-center border px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-75"
                >
                  SUBMIT A DESIGN
                </Link>
              ) : null}
            </div>
          ) : null}

          {gate.allowWaitlistAccessCode ? (
            <div>
              <button
                id="kx-gate-passcode-toggle"
                type="button"
                suppressHydrationWarning
                onClick={() => setShowPasscodeBox((prev) => !prev)}
                style={{ color: resolvedPalette.muted }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] underline underline-offset-4 hover:opacity-80"
              >
                <KeyRound className="h-3 w-3" />
                <span>Have an early-access passcode?</span>
              </button>

              {showPasscodeBox ? (
                <form
                  onSubmit={handlePasscodeSubmit}
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    id="kx-gate-passcode-input"
                    type="text"
                    suppressHydrationWarning
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="ENTER PASSCODE"
                    style={{
                      backgroundColor: resolvedPalette.bg,
                      borderColor: resolvedPalette.border,
                      color: resolvedPalette.ink,
                    }}
                    className="min-h-[40px] flex-1 border px-3.5 font-mono text-xs uppercase tracking-[0.16em] focus:outline-none"
                  />
                  <button
                    id="kx-gate-passcode-submit"
                    type="submit"
                    suppressHydrationWarning
                    style={{
                      backgroundColor: resolvedPalette.ink,
                      color: resolvedPalette.bg,
                    }}
                    className="min-h-[40px] cursor-pointer px-4 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
                  >
                    UNLOCK PREVIEW
                  </button>
                </form>
              ) : null}

              {passcodeError ? (
                <p
                  style={{ color: resolvedPalette.accent }}
                  className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em]"
                >
                  {passcodeError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
