"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  isFutureLaunchDate,
  isPriveRouteKey,
  type ComingSoonGate,
  type ManagedPageKey,
} from "@/lib/core-catalog";
import { formatDropEditionLabel } from "@/lib/flagship-media";
import {
  CAMPAIGN_CUTS,
  TrailerAudioEngine,
  formatTimecode,
  getCutDuration,
  getTrailerCanvasDimensions,
  loadTrailerImages,
  renderTrailerFrame,
  type CampaignCutId,
  type TrailerImageMap,
} from "@/lib/trailer-engine";

interface ComingSoonGateViewProps {
  gate: ComingSoonGate;
  pageKey: ManagedPageKey;
  onBypassGranted?: () => void;
}

function computeFoundingPassSerial(email: string): string {
  const clean = email.trim().toLowerCase();
  let hash = 5381;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return `KX-${hash.toString(16).toUpperCase().padStart(4, "0").slice(0, 4)}`;
}

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdownParts(launchDateIso?: string): CountdownParts | null {
  if (!isFutureLaunchDate(launchDateIso)) return null;
  const target = Date.parse(launchDateIso as string);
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

export interface EmbeddedTrailerModalProps {
  open: boolean;
  onClose: () => void;
  defaultCutId?: CampaignCutId;
  accentColor?: string;
  brandTitle?: string;
}

export function EmbeddedTrailerModal({
  open,
  onClose,
  defaultCutId = "knitx_manifesto",
  accentColor = "#C9A96E",
  brandTitle = "KNITX",
}: EmbeddedTrailerModalProps) {
  const { config, resolvedPalette } = useStorefrontConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<TrailerImageMap>({});
  const audioRef = useRef<TrailerAudioEngine | null>(null);
  const timeSecRef = useRef<number>(0);

  const [cutId, setCutId] = useState<CampaignCutId>(defaultCutId);
  const [playing, setPlaying] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(true);
  const [timeSec, setTimeSec] = useState<number>(0);
  const [imagesReady, setImagesReady] = useState<boolean>(false);

  const duration = getCutDuration(cutId);
  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || "DROP 001"
  );

  // Sync defaultCutId when opening
  useEffect(() => {
    if (open) {
      setCutId(defaultCutId);
      timeSecRef.current = 0;
      setTimeSec(0);
      setPlaying(true);
    }
  }, [open, defaultCutId]);

  // Escape key & body scroll lock
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  // Preload trailer images once modal opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    void loadTrailerImages().then((loaded) => {
      if (!active) return;
      imagesRef.current = loaded;
      setImagesReady(true);
    });
    return () => {
      active = false;
    };
  }, [open]);

  // Cleanup audio on close or unmount
  useEffect(() => {
    if (!open) {
      audioRef.current?.stop();
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new TrailerAudioEngine();
    }
    audioRef.current.setCut(cutId);
    audioRef.current.setMuted(muted);
    if (playing) {
      audioRef.current.start(timeSecRef.current, cutId);
    } else {
      audioRef.current.stop();
    }
    return () => {
      audioRef.current?.stop();
    };
  }, [open, cutId, playing, muted]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Animation loop + canvas rendering
  useEffect(() => {
    if (!open) return;
    const dims = getTrailerCanvasDimensions("16:9");
    let rafId = 0;
    let lastTs = performance.now();
    let localT = timeSecRef.current;

    const draw = (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (canvas.width !== dims.width || canvas.height !== dims.height) {
        canvas.width = dims.width;
        canvas.height = dims.height;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const gsmLabel = config.coreStore?.gsmRangeLabel || "240–460 GSM";
      renderTrailerFrame(ctx, dims.width, dims.height, t, imagesRef.current, {
        brandName: config.brandName || "KNITX",
        accentColor,
        editionLabel,
        dropTitle: config.activeDropTitle || "MONSOON CONCRETE",
        dropSubtitle:
          config.heroSubtitle ||
          `Exclusive numbered drops and heavyweight ${gsmLabel} essentials.`,
        coreTitle: config.coreStore?.title || config.coreTitle || "KNITX CORE",
        gsmRangeLabel: gsmLabel,
        cutId,
        backgroundStyle: "editorial_photo",
        corePalette: config.coreStore?.palette,
        themePalette: resolvedPalette,
        themePreset: config.theme?.activePreset,
        ambientEffect: config.theme?.ambientEffect,
      });
    };

    draw(localT);

    if (!playing) {
      return;
    }

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      localT += dt;
      if (localT >= duration) {
        localT = 0;
        audioRef.current?.seek(0);
      }
      timeSecRef.current = localT;
      setTimeSec(localT);
      draw(localT);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [
    open,
    playing,
    cutId,
    duration,
    imagesReady,
    accentColor,
    editionLabel,
    config,
    resolvedPalette,
  ]);

  const handleTogglePlay = useCallback(() => {
    setPlaying((prev) => !prev);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const handleScrub = useCallback(
    (nextVal: number) => {
      timeSecRef.current = nextVal;
      setTimeSec(nextVal);
      audioRef.current?.seek(nextVal);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        const dims = getTrailerCanvasDimensions("16:9");
        const gsmLabel = config.coreStore?.gsmRangeLabel || "240–460 GSM";
        renderTrailerFrame(ctx, dims.width, dims.height, nextVal, imagesRef.current, {
          brandName: config.brandName || "KNITX",
          accentColor,
          editionLabel,
          dropTitle: config.activeDropTitle || "MONSOON CONCRETE",
          dropSubtitle:
            config.heroSubtitle ||
            `Exclusive numbered drops and heavyweight ${gsmLabel} essentials.`,
          coreTitle: config.coreStore?.title || config.coreTitle || "KNITX CORE",
          gsmRangeLabel: gsmLabel,
          cutId,
          backgroundStyle: "editorial_photo",
          corePalette: config.coreStore?.palette,
          themePalette: resolvedPalette,
          themePreset: config.theme?.activePreset,
          ambientEffect: config.theme?.ambientEffect,
        });
      }
    },
    [accentColor, config, cutId, editionLabel, resolvedPalette]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${brandTitle} Campaign Film`}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#070709]/96 p-4 text-[#F5F0E8] backdrop-blur-md sm:p-8"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em]">
          <span
            aria-hidden="true"
            style={{ backgroundColor: accentColor }}
            className="h-2 w-2 shrink-0"
          />
          <span>{brandTitle} · CAMPAIGN FILM</span>
        </div>

        <button
          type="button"
          suppressHydrationWarning
          onClick={onClose}
          aria-label="Close campaign film modal"
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/25 bg-black/60 px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white hover:border-white"
        >
          <span>CLOSE</span>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Center Canvas Stage */}
      <div className="mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden">
        <div className="relative aspect-video w-full max-h-[68vh] overflow-hidden border border-white/20 bg-black shadow-2xl">
          <canvas
            ref={canvasRef}
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      {/* Bottom Controls: Play/Pause, Mute, Timeline Scrub, Cut Switcher */}
      <div className="mx-auto w-full max-w-6xl space-y-3 border border-white/15 bg-black/75 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            suppressHydrationWarning
            onClick={handleTogglePlay}
            style={{ backgroundColor: accentColor, color: "#070709" }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>PLAY</span>
              </>
            )}
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleToggleMute}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/25 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white hover:border-white"
          >
            {muted ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>UNMUTE</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>AUDIO ON</span>
              </>
            )}
          </button>

          <div className="flex min-w-[160px] flex-1 items-center gap-3">
            <input
              type="range"
              suppressHydrationWarning
              aria-label="Seek campaign film timeline"
              min={0}
              max={duration}
              step={0.05}
              value={timeSec}
              onChange={(e) => handleScrub(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer accent-white"
            />
            <span className="font-mono text-[10px] tabular-nums text-white/80">
              {formatTimecode(timeSec, cutId)} / {formatTimecode(duration, cutId)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5">
          {CAMPAIGN_CUTS.map((cut) => {
            const active = cut.id === cutId;
            return (
              <button
                key={cut.id}
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setCutId(cut.id);
                  timeSecRef.current = 0;
                  setTimeSec(0);
                  audioRef.current?.seek(0);
                }}
                style={
                  active
                    ? {
                        backgroundColor: "#FFFFFF",
                        color: "#070709",
                        borderColor: "#FFFFFF",
                      }
                    : undefined
                }
                className="h-7 cursor-pointer border border-white/20 px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/75 hover:border-white hover:text-white"
              >
                {cut.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ComingSoonGateView({
  gate,
  pageKey,
  onBypassGranted,
}: ComingSoonGateViewProps) {
  const { config } = useStorefrontConfig();
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [foundingSerial, setFoundingSerial] = useState<string | null>(null);
  const [refCopied, setRefCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showPasscodeBox, setShowPasscodeBox] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  const isSiteWideGate = Boolean(config.siteAccess?.siteWideComingSoon);
  const isPriveMood = !isSiteWideGate && isPriveRouteKey(pageKey);
  const coreConfig = config.subBrands?.core;
  const priveConfig = config.subBrands?.prive;
  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";

  const isDated =
    gate.status === "coming_soon_dated" && isFutureLaunchDate(gate.launchDate);

  const showTrailerButton =
    gate.showTrailerButton !== false &&
    (!isPriveMood || priveConfig?.trailerEnabled !== false);

  const bgImage = useMemo(() => {
    if (gate.backgroundImage?.trim()) return gate.backgroundImage.trim();
    if (isPriveMood) {
      return (
        priveConfig?.backgroundImage?.trim() ||
        "/images/v13-drops-shadow-runway.jpg"
      );
    }
    if (pageKey === "core") {
      return "/images/v13-core-hoodie-obsidian.jpg";
    }
    return "/images/hero-editorial-light.jpg";
  }, [gate.backgroundImage, isPriveMood, priveConfig?.backgroundImage, pageKey]);

  const accentColor = isPriveMood
    ? priveConfig?.palette?.accent || "#C9A96E"
    : config.accentColor || "#E11D2E";
  const inkColor = isPriveMood
    ? priveConfig?.palette?.ink || "#F5F0E8"
    : "#FFFFFF";
  const borderColor = isPriveMood
    ? priveConfig?.palette?.border || "rgba(201, 169, 110, 0.32)"
    : "rgba(255, 255, 255, 0.22)";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!showPasscodeBox) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowPasscodeBox(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showPasscodeBox]);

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
    !isSiteWideGate &&
    config.subBrands?.core?.enabled !== false &&
    config.coreEnabled !== false &&
    config.siteAccess.pages.core.status === "live" &&
    pageKey !== "core";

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

    const effectiveSource = isPriveMood ? "prive_application" : sourceKey;
    const effectivePageKey = isPriveMood ? "prive" : pageKey;

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          ...(applicantName.trim() ? { name: applicantName.trim() } : {}),
          source: effectiveSource,
          pageKey: effectivePageKey,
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
        setFoundingSerial(computeFoundingPassSerial(trimmed));
        setSubmittedMsg(
          isPriveMood
            ? data.alreadyRegistered
              ? "Your Privé community application is already on file."
              : "Privé community application received."
            : data.alreadyRegistered
              ? "Already on the Founding Notice list."
              : "Founding Pass issued. We will notify you first."
        );
        setEmail("");
        setApplicantName("");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReferral = async () => {
    if (
      !foundingSerial ||
      typeof window === "undefined" ||
      !navigator.clipboard
    ) {
      return;
    }
    try {
      const refUrl = `${window.location.origin}/?ref=${encodeURIComponent(foundingSerial)}`;
      await navigator.clipboard.writeText(refUrl);
      setRefCopied(true);
      window.setTimeout(() => setRefCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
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

    if (candidate === expectedMaster || candidate === expectedCore) {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("knitx_gate_bypass_v2", "1");
      }
      onBypassGranted?.();
      return;
    }

    setPasscodeError("Invalid early-access passcode.");
  };

  const displayBrandWordmark = isPriveMood
    ? priveConfig?.name || "KNITX PRIVÉ"
    : config.brandName || "KNITX";

  const comingSoonLayout =
    config.siteAccess?.pageLayouts?.comingSoon || "cinematic_full";
  const showBackdropPhoto = comingSoonLayout !== "minimal_typo";

  const rawHeadline = (
    gate.headline ||
    (isSiteWideGate ? config.brandName || "KNITX" : displayBrandWordmark)
  ).trim();
  const headlineWords = rawHeadline.split(/\s+/);
  const headlineMid =
    headlineWords.length > 2 ? Math.ceil(headlineWords.length / 2) : 1;
  const headlineLead = headlineWords.slice(0, headlineMid).join(" ");
  const headlineTail = headlineWords.slice(headlineMid).join(" ");

  return (
    <section
      id="kx-coming-soon-gate"
      data-page-key={pageKey}
      data-layout={comingSoonLayout}
      style={{
        backgroundColor: isPriveMood
          ? priveConfig?.palette?.bg || "#08080A"
          : "#09090B",
        color: inkColor,
      }}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-6 py-6 transition-colors sm:px-10 lg:h-[100svh] lg:max-h-[100svh] lg:overflow-hidden lg:px-14 lg:py-8 ${
        comingSoonLayout === "split_editorial" ? "lg:pr-[48%]" : ""
      }`}
    >
      {/* Editorial Atmospheric Photography + Clean Scrim */}
      {showBackdropPhoto ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-y-0 left-0 z-0 overflow-hidden ${
            comingSoonLayout === "split_editorial"
              ? "right-0 lg:left-[54%]"
              : "right-0"
          }`}
        >
          <img
            src={bgImage}
            alt=""
            className={`h-full w-full object-cover object-center ${
              comingSoonLayout === "split_editorial"
                ? "opacity-35 lg:opacity-95"
                : "opacity-45"
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                comingSoonLayout === "split_editorial"
                  ? "linear-gradient(180deg, rgba(9,9,11,0.35) 0%, rgba(9,9,11,0.18) 50%, rgba(9,9,11,0.58) 100%)"
                  : "linear-gradient(180deg, rgba(9,9,11,0.72) 0%, rgba(9,9,11,0.46) 45%, rgba(9,9,11,0.92) 100%)",
            }}
          />
        </div>
      ) : null}

      {/* Top Architectural Header Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] shrink-0 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={
              isPriveMood
                ? "font-editorial text-lg italic tracking-[0.06em] text-[#F5F0E8]"
                : "font-syne text-[15px] font-extrabold uppercase tracking-[0.28em] text-white"
            }
          >
            {isSiteWideGate ? config.brandName || "KNITX" : displayBrandWordmark}
          </span>
          <span className="hidden h-3 w-px bg-white/25 sm:inline-block" />
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-white/55 sm:inline">
            {isDated ? "Scheduled Opening" : "Atelier · India"}
          </span>
        </div>

        <div className="flex items-center gap-5">
          {coreIsLive ? (
            <Link
              href="/core"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 transition-colors hover:text-white"
            >
              <span>{config.subBrands?.core?.name || "KNITX Core"}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}

          {gate.allowWaitlistAccessCode ? (
            <button
              id="kx-gate-passcode-toggle"
              type="button"
              suppressHydrationWarning
              onClick={() => setShowPasscodeBox((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2 border-b border-white/30 pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75 transition-colors hover:border-white hover:text-white"
            >
              <KeyRound className="h-3 w-3" />
              <span>Access Code</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Editorial Centerpiece */}
      <div
        className={`relative z-10 mx-auto my-auto flex w-full max-w-[1440px] flex-1 min-h-0 flex-col justify-center py-6 ${
          comingSoonLayout === "split_editorial"
            ? "items-start text-left"
            : "items-center text-center"
        }`}
      >
        <div
          className={
            comingSoonLayout === "split_editorial"
              ? "w-full max-w-xl"
              : "w-full max-w-3xl"
          }
        >
          <p
            style={{ color: isPriveMood ? accentColor : "rgba(255,255,255,0.68)" }}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.3em]"
          >
            {gate.eyebrow?.trim() ||
              (isSiteWideGate
                ? "KNITX · FIRST EDITION"
                : `${displayBrandWordmark} · OPENING SOON`)}
          </p>

          <h1
            className="mt-5 text-4xl leading-[0.95] tracking-[-0.03em] break-words sm:text-6xl lg:text-[72px]"
            style={{ color: inkColor }}
          >
            {isPriveMood ? (
              <span className="font-editorial font-normal italic">
                {rawHeadline}
              </span>
            ) : (
              <>
                <span className="font-syne font-extrabold uppercase">
                  {headlineLead}
                </span>
                {headlineTail ? (
                  <>
                    {" "}
                    <span className="font-editorial font-normal italic text-white/90">
                      {headlineTail}
                    </span>
                  </>
                ) : null}
              </>
            )}
          </h1>

          {gate.subline ? (
            <p
              className={`mt-5 text-sm leading-relaxed text-white/70 sm:text-[15px] ${
                comingSoonLayout === "split_editorial"
                  ? "max-w-md"
                  : "mx-auto max-w-lg"
              }`}
            >
              {gate.subline}
            </p>
          ) : null}

          {/* Borderless Hairline Countdown (only rendered if future date is set) */}
          {isDated ? (
            <div
              id="kx-gate-countdown"
              className={`mt-8 grid max-w-md grid-cols-4 gap-4 border-y border-white/15 py-4 ${
                comingSoonLayout === "split_editorial" ? "" : "mx-auto"
              }`}
            >
              {[
                { label: "DAYS", val: mounted && countdown ? countdown.days : "--" },
                { label: "HOURS", val: mounted && countdown ? countdown.hours : "--" },
                { label: "MINS", val: mounted && countdown ? countdown.minutes : "--" },
                { label: "SECS", val: mounted && countdown ? countdown.seconds : "--" },
              ].map((cell) => (
                <div key={cell.label} className="text-center">
                  <div className="font-mono text-2xl font-semibold tracking-[0.08em] tabular-nums text-white sm:text-3xl">
                    {cell.val}
                  </div>
                  <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.24em] text-white/45">
                    {cell.label}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* Refined Single-Line Waitlist Form */}
          {gate.showEmailSignup ? (
            <form
              id="kx-gate-email-form"
              onSubmit={handleLeadSubmit}
              noValidate
              className={`mt-8 w-full max-w-lg ${
                comingSoonLayout === "split_editorial" ? "" : "mx-auto"
              }`}
            >
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
                {isPriveMood ? (
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Name or @handle"
                    aria-label="Name or Instagram handle"
                    className="h-12 border border-white/20 bg-white/[0.05] px-4 text-sm text-white placeholder:text-white/40 backdrop-blur-md transition-colors focus:border-white/70 focus:outline-none sm:w-40"
                  />
                ) : null}
                <input
                  id="kx-gate-email-input"
                  type="email"
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email for early access"
                  aria-label="Email address for early notice"
                  className="h-12 flex-1 border border-white/20 bg-white/[0.05] px-4 text-sm text-white placeholder:text-white/40 backdrop-blur-md transition-colors focus:border-white/70 focus:outline-none"
                />
                <button
                  id="kx-gate-email-submit"
                  type="submit"
                  suppressHydrationWarning
                  disabled={submitting}
                  style={{
                    backgroundColor: isPriveMood ? accentColor : "#FFFFFF",
                    color: "#09090B",
                  }}
                  className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <span>
                    {submitting
                      ? "Saving..."
                      : isPriveMood
                        ? "Apply"
                        : "Notify Me"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {submittedMsg || errorMsg ? (
                <div
                  className={`mt-3 flex flex-wrap items-center gap-3 ${
                    comingSoonLayout === "split_editorial"
                      ? "justify-start"
                      : "justify-center"
                  }`}
                >
                  <p
                    id="kx-gate-status"
                    aria-live="polite"
                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      errorMsg ? "text-red-300" : "text-emerald-300"
                    }`}
                  >
                    {submittedMsg ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : null}
                    <span>{errorMsg || submittedMsg}</span>
                  </p>

                  {foundingSerial && !errorMsg ? (
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => void handleCopyReferral()}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-white/25 bg-white/[0.05] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 transition-colors hover:border-white"
                    >
                      <Copy className="h-2.5 w-2.5" />
                      <span>
                        {refCopied
                          ? "Referral Link Copied"
                          : `Pass ${foundingSerial} · Copy Invite`}
                      </span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </form>
          ) : null}

          {/* Subtle Campaign Film Trigger */}
          {showTrailerButton ? (
            <div
              className={`mt-6 flex ${
                comingSoonLayout === "split_editorial"
                  ? "justify-start"
                  : "justify-center"
              }`}
            >
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setTrailerOpen(true)}
                className="group inline-flex cursor-pointer items-center gap-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75 transition-colors hover:text-white"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-[#09090B]">
                  <Play className="ml-0.5 h-3 w-3 fill-current" />
                </span>
                <span>Watch Campaign Film</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Quiet Editorial Bottom Ledger (Two Houses Overview — Zero Visual Clutter) */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] shrink-0 border-t border-white/15 pt-4">
        {isSiteWideGate ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-8">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[9.5px] text-white/40">01</span>
                <span className="font-syne text-xs font-bold uppercase tracking-[0.14em] text-white">
                  {coreConfig?.name || "KNITX Core"}
                </span>
              </div>
              <span className="truncate font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                {gsmRangeLabel} · Everyday Essentials
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-4 sm:border-l sm:border-white/15 sm:pl-8">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[9.5px] text-[#C9A96E]/70">02</span>
                <span className="font-editorial text-base italic tracking-[0.02em] text-[#F5F0E8]">
                  {priveConfig?.name || "KNITX Privé"}
                </span>
              </div>
              <span className="truncate font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                Numbered Archive · By Invitation
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/45">
            <span>{displayBrandWordmark}</span>
            <span>{gsmRangeLabel} · Cut to Order in India</span>
          </div>
        )}
      </div>

      {/* Floating Early Access Passcode Modal Overlay */}
      {showPasscodeBox && gate.allowWaitlistAccessCode ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Early access passcode"
          onClick={() => setShowPasscodeBox(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            style={{ borderColor }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border bg-[#0A0A0C]/95 p-5 text-left shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                <KeyRound className="h-3.5 w-3.5" style={{ color: accentColor }} />
                <span>EARLY ACCESS PASSCODE</span>
              </div>
              <button
                type="button"
                suppressHydrationWarning
                aria-label="Close passcode prompt"
                onClick={() => setShowPasscodeBox(false)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/20 text-white/75 hover:border-white hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form
              onSubmit={handlePasscodeSubmit}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                id="kx-gate-passcode-input"
                type="text"
                suppressHydrationWarning
                autoFocus
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="ENTER PASSCODE"
                className="min-h-[42px] flex-1 border border-white/25 bg-black/80 px-3.5 font-mono text-xs uppercase tracking-[0.16em] text-white placeholder:text-white/45 focus:outline-none"
              />
              <button
                id="kx-gate-passcode-submit"
                type="submit"
                suppressHydrationWarning
                style={{
                  backgroundColor: isPriveMood ? accentColor : "#FFFFFF",
                  color: "#070709",
                }}
                className="min-h-[42px] cursor-pointer px-4 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
              >
                UNLOCK PREVIEW
              </button>
            </form>

            {passcodeError ? (
              <p
                style={{ color: accentColor }}
                className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                {passcodeError}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Embedded Full-Screen Trailer Modal */}
      <EmbeddedTrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        defaultCutId={isPriveMood ? "drops_glimpse" : "knitx_manifesto"}
        accentColor={accentColor}
        brandTitle={displayBrandWordmark}
      />
    </section>
  );
}
