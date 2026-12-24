"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  KeyRound,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import OfferGameWidget from "@/components/OfferGameWidget";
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
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [spotlight, setSpotlight] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({ x: 50, y: 35, visible: false });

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
  const showOfferWheelTrigger =
    Boolean(gate.showOfferWidget || config.engagement?.gameEnabled) &&
    config.engagement?.gameType !== "none";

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
    if (!showPasscodeBox && !offerModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowPasscodeBox(false);
        setOfferModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showPasscodeBox, offerModalOpen]);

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

  return (
    <section
      id="kx-coming-soon-gate"
      data-page-key={pageKey}
      data-layout={comingSoonLayout}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSpotlight({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
            visible: true,
          });
        }
      }}
      onPointerLeave={() =>
        setSpotlight((prev) => ({ ...prev, visible: false }))
      }
      style={{
        backgroundColor: isPriveMood
          ? priveConfig?.palette?.bg || "#070709"
          : comingSoonLayout === "minimal_typo"
            ? "#0A0A0B"
            : "#0A0A0A",
        color: inkColor,
      }}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-4 py-5 transition-colors sm:px-8 lg:h-[100svh] lg:max-h-[100svh] lg:overflow-hidden lg:py-5 xl:py-7 ${
        comingSoonLayout === "split_editorial" ? "lg:pr-[48%]" : ""
      }`}
    >
      {/* Full-Bleed or Split Atmospheric Photography + Scrim */}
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
            className={`h-full w-full scale-[1.03] object-cover object-center transition-transform duration-[16000ms] ${
              comingSoonLayout === "split_editorial"
                ? "opacity-45 lg:opacity-95"
                : "opacity-50"
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                comingSoonLayout === "split_editorial"
                  ? "linear-gradient(180deg, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0.25) 50%, rgba(10,10,10,0.65) 100%)"
                  : isPriveMood
                    ? "linear-gradient(180deg, rgba(7,7,9,0.82) 0%, rgba(7,7,9,0.52) 45%, rgba(7,7,9,0.94) 100%)"
                    : "linear-gradient(180deg, rgba(10,10,10,0.80) 0%, rgba(10,10,10,0.55) 45%, rgba(10,10,10,0.92) 100%)",
            }}
          />
          {comingSoonLayout === "cinematic_full" ? (
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: spotlight.visible ? 1 : 0.45,
                background: `radial-gradient(520px circle at ${spotlight.x}% ${spotlight.y}%, rgba(201, 169, 110, 0.14), transparent 65%)`,
              }}
            />
          ) : null}
        </div>
      ) : null}

      {/* Top Bar: Quiet Monogram Left + Floating Passcode Trigger Right */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-white/85">
          <span
            aria-hidden="true"
            style={{ backgroundColor: accentColor }}
            className="h-1.5 w-1.5 shrink-0"
          />
          <span className={isPriveMood ? "font-editorial text-sm italic tracking-[0.18em] normal-case" : ""}>
            {isSiteWideGate ? config.brandName || "KNITX" : displayBrandWordmark}
          </span>
          <span className="text-white/40">·</span>
          <span style={{ color: accentColor }}>
            {isSiteWideGate
              ? isDated
                ? "SCHEDULED OPENING"
                : "LAUNCHING SOON"
              : isDated
                ? "SCHEDULED OPENING"
                : "COMING SOON"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {coreIsLive ? (
            <Link
              href="/core"
              style={{ color: accentColor }}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] hover:opacity-80"
            >
              <span>EXPLORE {config.subBrands?.core?.name || "KNITX CORE"}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}

          {gate.allowWaitlistAccessCode ? (
            <button
              id="kx-gate-passcode-toggle"
              type="button"
              suppressHydrationWarning
              onClick={() => setShowPasscodeBox((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/80 backdrop-blur-sm transition-colors hover:border-white hover:text-white"
            >
              <KeyRound className="h-3 w-3" />
              <span>EARLY ACCESS PASSCODE</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Center Stage */}
      {isSiteWideGate ? (
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1440px] flex-1 min-h-0 grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12 lg:gap-7 lg:py-2">
          {/* Left Editorial Hero + Film + Email Form */}
          <div className="flex flex-col items-start text-left lg:col-span-6">
            {gate.eyebrow?.trim() ? (
              <p
                style={{ color: accentColor }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
              >
                {gate.eyebrow.trim()}
              </p>
            ) : null}

            <h1
              className="mt-2 font-poster text-4xl leading-[0.92] uppercase tracking-[0.01em] break-words sm:text-5xl xl:text-[56px]"
              style={{ color: inkColor }}
            >
              {gate.headline || config.brandName || "KNITX"}
            </h1>

            {gate.subline ? (
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-white/80">
                {gate.subline}
              </p>
            ) : null}

            {isDated ? (
              <div
                id="kx-gate-countdown"
                style={{ borderColor }}
                className="mt-4 grid w-full max-w-md grid-cols-4 gap-2 border-y py-2.5 text-center"
              >
                {[
                  { label: "DAYS", val: mounted && countdown ? countdown.days : "--" },
                  { label: "HRS", val: mounted && countdown ? countdown.hours : "--" },
                  { label: "MIN", val: mounted && countdown ? countdown.minutes : "--" },
                  { label: "SEC", val: mounted && countdown ? countdown.seconds : "--" },
                ].map((cell) => (
                  <div key={cell.label}>
                    <div className="font-mono text-xl font-bold tracking-[0.1em] tabular-nums text-white sm:text-2xl">
                      {cell.val}
                    </div>
                    <div className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.22em] text-white/60">
                      {cell.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-5 flex w-full max-w-lg flex-col items-start gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {showTrailerButton ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setTrailerOpen(true)}
                    style={{
                      borderColor: accentColor,
                      color: inkColor,
                    }}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 border bg-black/60 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-md transition-colors hover:bg-white hover:text-[#070709]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>WATCH CAMPAIGN FILM</span>
                  </button>
                ) : null}

                {showOfferWheelTrigger ? (
                  <button
                    id="kx-gate-offer-trigger"
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setOfferModalOpen(true)}
                    style={{
                      borderColor: "#C9A96E",
                      color: "#F5F0E8",
                    }}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border bg-[#111114]/85 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors hover:bg-[#C9A96E] hover:text-[#070709]"
                  >
                    <Gift className="h-3.5 w-3.5 text-[#C9A96E]" />
                    <span>SPIN LAUNCH WHEEL</span>
                  </button>
                ) : null}
              </div>

              {gate.showEmailSignup ? (
                <form
                  id="kx-gate-email-form"
                  onSubmit={handleLeadSubmit}
                  style={{ borderColor }}
                  className="w-full space-y-2 border bg-black/55 p-2.5 backdrop-blur-md"
                  noValidate
                >
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="kx-gate-email-input"
                      type="email"
                      suppressHydrationWarning
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      aria-label="Email address for early notice"
                      className="min-h-[42px] flex-1 border border-white/20 bg-black/60 px-3.5 font-sans text-sm text-white placeholder:text-white/45 focus:border-white focus:outline-none"
                    />
                    <button
                      id="kx-gate-email-submit"
                      type="submit"
                      suppressHydrationWarning
                      disabled={submitting}
                      style={{
                        backgroundColor: "#FFFFFF",
                        color: "#070709",
                      }}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <span>{submitting ? "SAVING..." : "NOTIFY ME"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {submittedMsg || errorMsg ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <p
                        id="kx-gate-status"
                        aria-live="polite"
                        style={{ color: errorMsg ? accentColor : "#A7F3D0" }}
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
                      >
                        {submittedMsg ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                        <span>{errorMsg || submittedMsg}</span>
                      </p>

                      {foundingSerial && !errorMsg ? (
                        <div className="flex items-center gap-2">
                          <span className="border border-[#C9A96E]/50 bg-[#070709] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#C9A96E]">
                            PASS {foundingSerial}
                          </span>
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => void handleCopyReferral()}
                            className="inline-flex cursor-pointer items-center gap-1 border border-white/25 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-white/90 hover:border-white"
                          >
                            <Copy className="h-2.5 w-2.5" />
                            <span>
                              {refCopied ? "COPIED" : `/?ref=${foundingSerial}`}
                            </span>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </form>
              ) : null}
            </div>
          </div>

          {/* Right Side-by-Side Two Houses Showcase */}
          <div
            id="kx-gate-two-houses"
            className="grid grid-cols-1 gap-3.5 text-left sm:grid-cols-2 lg:col-span-6 xl:gap-4"
          >
            {/* 01 · KNITX CORE */}
            <article
              style={{ borderColor: "rgba(255, 255, 255, 0.2)" }}
              className="flex flex-col overflow-hidden border bg-black/55 backdrop-blur-md transition-colors hover:border-white/35"
            >
              <div className="relative h-36 w-full shrink-0 overflow-hidden border-b border-white/15 bg-[#121214] sm:h-32 xl:h-44">
                <img
                  src="/images/v13-core-hoodie-obsidian.jpg"
                  alt="KNITX Core heavyweight studio essentials"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-2.5 left-2.5 border border-white/25 bg-black/75 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-white">
                  01 · PERMANENT ESSENTIALS
                </div>
                <div className="absolute right-2.5 bottom-2.5 bg-white px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-[#0A0A0A]">
                  COMING SOON
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 xl:p-5">
                <div>
                  <h2 className="font-syne text-lg font-extrabold uppercase tracking-tight text-white xl:text-xl">
                    {coreConfig?.name || "KNITX CORE"}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-white/75">
                    {coreConfig?.tagline ||
                      "Permanent heavyweight knitwear essentials engineered for daily rotation."}
                  </p>
                </div>

                <ul className="mt-3 space-y-1.5 border-t border-white/15 pt-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/85 xl:text-[10px]">
                  <li className="flex items-center gap-2">
                    <span className="h-1 w-1 shrink-0 bg-white" />
                    <span>{gsmRangeLabel} Combed French Terry</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1 w-1 shrink-0 bg-white" />
                    <span>Hoodies · Sweatshirts · Joggers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1 w-1 shrink-0 bg-white" />
                    <span>Garment-Dyed Mineral Colorways</span>
                  </li>
                </ul>
              </div>
            </article>

            {/* 02 · KNITX PRIVÉ */}
            <article
              style={{
                borderColor:
                  priveConfig?.palette?.border || "rgba(201, 169, 110, 0.36)",
                backgroundColor: priveConfig?.palette?.bg || "#070709",
                color: priveConfig?.palette?.ink || "#F5F0E8",
              }}
              className="flex flex-col overflow-hidden border transition-colors hover:border-[#C9A96E]/60"
            >
              <div
                style={{
                  borderColor:
                    priveConfig?.palette?.border || "rgba(201, 169, 110, 0.28)",
                }}
                className="relative h-36 w-full shrink-0 overflow-hidden border-b bg-[#070709] sm:h-32 xl:h-44"
              >
                <img
                  src="/images/v13-drops-shadow-runway.jpg"
                  alt="KNITX Privé archival drops and salon"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/88 via-[#070709]/25 to-transparent" />
                <div
                  style={{
                    borderColor:
                      priveConfig?.palette?.border || "rgba(201, 169, 110, 0.4)",
                    color: priveConfig?.palette?.accent || "#C9A96E",
                  }}
                  className="absolute top-2.5 left-2.5 border bg-[#070709]/85 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.2em]"
                >
                  02 · ARCHIVAL SALON
                </div>
                <div
                  style={{
                    backgroundColor: priveConfig?.palette?.accent || "#C9A96E",
                    color: "#070709",
                  }}
                  className="absolute right-2.5 bottom-2.5 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.18em]"
                >
                  BY INVITATION
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 xl:p-5">
                <div>
                  <h2
                    style={{ color: priveConfig?.palette?.ink || "#F5F0E8" }}
                    className="font-editorial text-2xl leading-none font-normal italic tracking-tight xl:text-[26px]"
                  >
                    {priveConfig?.name || "KNITX PRIVÉ"}
                  </h2>
                  <p
                    style={{ color: priveConfig?.palette?.muted || "#9D9589" }}
                    className="mt-1.5 line-clamp-2 text-xs leading-snug"
                  >
                    {priveConfig?.tagline ||
                      "Numbered archival releases, community ballots, and creator residencies."}
                  </p>
                </div>

                <ul
                  style={{
                    borderColor:
                      priveConfig?.palette?.border || "rgba(201, 169, 110, 0.28)",
                    color: priveConfig?.palette?.ink || "#F5F0E8",
                  }}
                  className="mt-3 space-y-1.5 border-t pt-2.5 font-mono text-[9px] uppercase tracking-[0.12em] xl:text-[10px]"
                >
                  <li className="flex items-center gap-2">
                    <span
                      style={{
                        backgroundColor:
                          priveConfig?.palette?.accent || "#C9A96E",
                      }}
                      className="h-1 w-1 shrink-0"
                    />
                    <span>1-of-1 Outerwear · Numbered Drops</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      style={{
                        backgroundColor:
                          priveConfig?.palette?.accent || "#C9A96E",
                      }}
                      className="h-1 w-1 shrink-0"
                    />
                    <span>Archive · Ballot · Creator Residency</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      style={{
                        backgroundColor:
                          priveConfig?.palette?.accent || "#C9A96E",
                      }}
                      className="h-1 w-1 shrink-0"
                    />
                    <span>Strictly Zero Restocks</span>
                  </li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-1 min-h-0 flex-col items-center justify-center py-4 text-center">
          {gate.eyebrow?.trim() ? (
            <p
              style={{ color: accentColor }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
            >
              {gate.eyebrow.trim()}
            </p>
          ) : null}

          <h1
            className={
              isPriveMood
                ? "mt-2.5 font-editorial text-4xl leading-[0.94] font-normal italic tracking-[-0.01em] break-words sm:text-6xl xl:text-7xl"
                : "mt-2.5 font-poster text-4xl leading-[0.9] uppercase tracking-[0.01em] break-words sm:text-6xl xl:text-7xl"
            }
            style={{ color: inkColor }}
          >
            {gate.headline || displayBrandWordmark}
          </h1>

          {gate.subline ? (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
              {gate.subline}
            </p>
          ) : null}

          {isDated ? (
            <div
              id="kx-gate-countdown"
              style={{ borderColor }}
              className="mt-5 grid w-full max-w-lg grid-cols-4 gap-3 border-y py-3 text-center"
            >
              {[
                { label: "DAYS", val: mounted && countdown ? countdown.days : "--" },
                { label: "HRS", val: mounted && countdown ? countdown.hours : "--" },
                { label: "MIN", val: mounted && countdown ? countdown.minutes : "--" },
                { label: "SEC", val: mounted && countdown ? countdown.seconds : "--" },
              ].map((cell) => (
                <div key={cell.label}>
                  <div className="font-mono text-2xl font-bold tracking-[0.1em] tabular-nums text-white sm:text-3xl">
                    {cell.val}
                  </div>
                  <div className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.22em] text-white/60">
                    {cell.label}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-6 flex w-full max-w-xl flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {showTrailerButton ? (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setTrailerOpen(true)}
                  style={{
                    borderColor: accentColor,
                    color: inkColor,
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 border bg-black/55 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em] backdrop-blur-md transition-colors hover:bg-white hover:text-[#070709]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>WATCH FILM</span>
                </button>
              ) : null}

              {showOfferWheelTrigger ? (
                <button
                  id="kx-gate-offer-trigger"
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setOfferModalOpen(true)}
                  style={{
                    borderColor: "#C9A96E",
                    color: "#F5F0E8",
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border bg-[#111114]/85 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors hover:bg-[#C9A96E] hover:text-[#070709]"
                >
                  <Gift className="h-3.5 w-3.5 text-[#C9A96E]" />
                  <span>SPIN LAUNCH WHEEL</span>
                </button>
              ) : null}
            </div>

            {gate.showEmailSignup ? (
              <form
                id="kx-gate-email-form"
                onSubmit={handleLeadSubmit}
                style={{ borderColor }}
                className="w-full space-y-2 border bg-black/50 p-3.5 backdrop-blur-md"
                noValidate
              >
                {isPriveMood ? (
                  <p
                    style={{ color: accentColor }}
                    className="text-left font-mono text-[9px] font-bold uppercase tracking-[0.2em]"
                  >
                    APPLY FOR KNITX PRIVÉ COMMUNITY
                  </p>
                ) : null}
                <div className="flex flex-col gap-2 sm:flex-row">
                  {isPriveMood ? (
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Name or @instagram"
                      aria-label="Name or Instagram handle"
                      className="min-h-[44px] border border-white/20 bg-black/60 px-3.5 font-sans text-sm text-white placeholder:text-white/45 focus:border-white focus:outline-none sm:w-44"
                    />
                  ) : null}
                  <input
                    id="kx-gate-email-input"
                    type="email"
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email address for early notice"
                    className="min-h-[44px] flex-1 border border-white/20 bg-black/60 px-4 font-sans text-sm text-white placeholder:text-white/45 focus:border-white focus:outline-none"
                  />
                  <button
                    id="kx-gate-email-submit"
                    type="submit"
                    suppressHydrationWarning
                    disabled={submitting}
                    style={{
                      backgroundColor: isPriveMood ? accentColor : "#FFFFFF",
                      color: "#070709",
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "SAVING..."
                        : isPriveMood
                          ? "APPLY"
                          : "NOTIFY ME"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {submittedMsg || errorMsg ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <p
                      id="kx-gate-status"
                      aria-live="polite"
                      style={{ color: errorMsg ? accentColor : "#A7F3D0" }}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
                    >
                      {submittedMsg ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                      <span>{errorMsg || submittedMsg}</span>
                    </p>
                    {foundingSerial && !errorMsg ? (
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => void handleCopyReferral()}
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/25 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-white/90 hover:border-white"
                      >
                        <Copy className="h-2.5 w-2.5" />
                        <span>
                          {refCopied
                            ? "REF COPIED"
                            : `PASS ${foundingSerial}`}
                        </span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </form>
            ) : null}
          </div>
        </div>
      )}

      {/* Bottom Craft Strip (single compact div row, never <footer>) */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] shrink-0">
        {isSiteWideGate ? (
          <div className="grid grid-cols-1 gap-px border border-white/20 bg-white/20 sm:grid-cols-3">
            {[
              `${gsmRangeLabel.toUpperCase()} COMBED INDIAN TERRY`,
              "0% DEADSTOCK · CUT TO ORDER",
              "TWO HOUSES · ONE ATELIER",
            ].map((item) => (
              <div
                key={item}
                className="bg-black/75 px-3 py-2 text-center font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md"
              >
                {item}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between border-t border-white/15 pt-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
            <span>{displayBrandWordmark}</span>
            <span>{gsmRangeLabel.toUpperCase()} · CUT TO ORDER</span>
          </div>
        )}
      </div>

      {/* Floating Spin Launch Wheel / Offer Modal Overlay (never alters viewport height) */}
      {offerModalOpen && showOfferWheelTrigger ? (
        <div
          id="kx-gate-offer-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Spin launch wheel"
          onClick={() => setOfferModalOpen(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-[#C9A96E]/35 bg-[#070709] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#C9A96E]/25 bg-[#111114] px-4 py-2.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A96E]">
                KNITX LAUNCH OFFER
              </span>
              <button
                type="button"
                suppressHydrationWarning
                aria-label="Close launch wheel"
                onClick={() => setOfferModalOpen(false)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/25 bg-black/80 text-white/80 hover:border-white hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <OfferGameWidget
              pageKey={pageKey}
              source={sourceKey}
              darkSurface
              forceMount
              className="border-0"
            />
          </div>
        </div>
      ) : null}

      {/* Floating Early Access Passcode Modal Overlay (never increases viewport height) */}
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
