"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [activePlateIdx, setActivePlateIdx] = useState(0);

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

  const editorialPlates = useMemo(
    () => [
      {
        index: "01",
        tag: isPriveMood ? "PRIVÉ · SALON" : "HOUSE · EDITION 01",
        title: isPriveMood
          ? priveConfig?.name || "KNITX Privé"
          : "Campaign Flagship",
        spec: isPriveMood
          ? "NUMBERED HANDMADE ARCHIVE"
          : `${gsmRangeLabel.toUpperCase()} · INDIA ATELIER`,
        image: bgImage,
      },
      {
        index: "02",
        tag: "01 · PERMANENT LINE",
        title: coreConfig?.name || "KNITX Core",
        spec: `${gsmRangeLabel.toUpperCase()} COMBED FRENCH TERRY`,
        image: "/images/v13-core-hoodie-obsidian.jpg",
      },
      {
        index: "03",
        tag: "02 · BY INVITATION",
        title: priveConfig?.name || "KNITX Privé",
        spec: "1-OF-1 COLLECTOR RELEASES · ZERO RESTOCKS",
        image: "/images/v13-drops-shadow-runway.jpg",
      },
    ],
    [bgImage, coreConfig?.name, gsmRangeLabel, isPriveMood, priveConfig?.name]
  );

  // Subtle auto-advance through the 3 studio plates every 7s (pauses if user prefers reduced motion)
  useEffect(() => {
    if (prefersReduced || trailerOpen || showPasscodeBox) return;
    const timer = window.setInterval(() => {
      setActivePlateIdx((prev) => (prev + 1) % editorialPlates.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [prefersReduced, trailerOpen, showPasscodeBox, editorialPlates.length]);

  const activePlate = editorialPlates[activePlateIdx] || editorialPlates[0];
  const isMinimalTypo = comingSoonLayout === "minimal_typo";
  const isSplitEditorial = comingSoonLayout === "split_editorial";

  return (
    <section
      id="kx-coming-soon-gate"
      data-page-key={pageKey}
      data-layout={comingSoonLayout}
      style={{
        backgroundColor: isPriveMood
          ? priveConfig?.palette?.bg || "#070709"
          : "#070709",
        color: inkColor,
      }}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-5 py-5 sm:px-9 sm:py-6 lg:h-[100svh] lg:max-h-[100svh] lg:overflow-hidden lg:px-14 lg:py-7"
    >
      {/* Live Crossfading Editorial Photography Backdrop */}
      {showBackdropPhoto ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-y-0 left-0 z-0 overflow-hidden ${
            isSplitEditorial ? "right-0 lg:left-[52%]" : "right-0"
          }`}
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={activePlate.image}
              src={activePlate.image}
              alt=""
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{
                opacity: isSplitEditorial ? 0.85 : 0.44,
                scale: prefersReduced ? 1.02 : 1.01,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />
          </AnimatePresence>

          {/* Architectural Editorial Scrim + Subtle Film Grain */}
          <div
            className="absolute inset-0"
            style={{
              background: isSplitEditorial
                ? "linear-gradient(90deg, rgba(7,7,9,0.92) 0%, rgba(7,7,9,0.28) 45%, rgba(7,7,9,0.5) 100%)"
                : "linear-gradient(115deg, rgba(7,7,9,0.92) 0%, rgba(7,7,9,0.68) 48%, rgba(7,7,9,0.48) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(7,7,9,0.55) 0%, transparent 30%, rgba(7,7,9,0.88) 100%)",
            }}
          />
        </div>
      ) : null}

      {/* Monumental Architectural Watermark Ghost Behind Content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-12 z-[1] hidden select-none justify-center overflow-hidden opacity-[0.045] lg:flex"
      >
        <span className="font-syne text-[19vw] font-extrabold leading-none tracking-[-0.06em] uppercase text-white">
          {config.brandName || "KNITX"}
        </span>
      </div>

      {/* Top Architectural Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1480px] shrink-0 items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3.5">
          <span
            className={
              isPriveMood
                ? "font-editorial text-xl italic tracking-[0.06em] text-[#F5F0E8]"
                : "font-syne text-[16px] font-extrabold uppercase tracking-[0.28em] text-white"
            }
          >
            {isSiteWideGate ? config.brandName || "KNITX" : displayBrandWordmark}
          </span>
          <span className="hidden h-3.5 w-px bg-white/25 sm:inline-block" />
          <span className="hidden items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.24em] text-white/65 sm:inline-flex">
            <span
              style={{ backgroundColor: isPriveMood ? accentColor : "#E5D3B3" }}
              className="h-1.5 w-1.5 animate-pulse rounded-full"
            />
            <span>{isDated ? "Scheduled Opening" : "Opening Soon · India"}</span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          {coreIsLive ? (
            <Link
              href="/core"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85 transition-colors hover:text-white"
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
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-[#070709]"
            >
              <KeyRound className="h-3 w-3" />
              <span>Access Code</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Asymmetric Editorial Stage */}
      <div
        className={`relative z-10 mx-auto my-auto grid w-full max-w-[1480px] flex-1 min-h-0 grid-cols-1 items-center gap-8 py-5 ${
          isMinimalTypo
            ? "max-w-3xl text-center"
            : "lg:grid-cols-12 lg:gap-10 lg:py-3"
        }`}
      >
        {/* LEFT COLUMN (7 cols): Sculptural Type, Countdown, Waitlist + Cinema Film Card */}
        <div
          className={`flex flex-col ${
            isMinimalTypo
              ? "items-center text-center"
              : "items-start text-left lg:col-span-7"
          }`}
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ color: isPriveMood ? accentColor : "#E5D3B3" }}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em]"
          >
            {gate.eyebrow?.trim() ||
              (isSiteWideGate
                ? "EDITION 01 · PRIVATE FOUNDING LIST"
                : `${displayBrandWordmark} · OPENING SOON`)}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-4xl leading-[0.92] tracking-[-0.03em] break-words sm:text-6xl xl:text-[74px]"
            style={{ color: inkColor }}
          >
            {isPriveMood ? (
              <span className="font-editorial font-normal italic">
                {rawHeadline}
              </span>
            ) : (
              <>
                <span className="block font-syne font-extrabold uppercase">
                  {headlineLead}
                </span>
                {headlineTail ? (
                  <span className="block font-editorial font-normal italic text-[#EFE8DC]">
                    {headlineTail}
                  </span>
                ) : null}
              </>
            )}
          </motion.h1>

          {gate.subline ? (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-4 text-sm leading-relaxed text-white/70 sm:text-[15px] ${
                isMinimalTypo ? "max-w-lg" : "max-w-xl"
              }`}
            >
              {gate.subline}
            </motion.p>
          ) : null}

          {/* Conditional Architectural Countdown */}
          {isDated ? (
            <div
              id="kx-gate-countdown"
              className={`mt-6 flex flex-wrap items-baseline gap-5 border-y border-white/15 py-3.5 sm:gap-8 ${
                isMinimalTypo ? "justify-center" : ""
              }`}
            >
              {[
                { label: "DAYS", val: mounted && countdown ? countdown.days : "--" },
                { label: "HRS", val: mounted && countdown ? countdown.hours : "--" },
                { label: "MIN", val: mounted && countdown ? countdown.minutes : "--" },
                { label: "SEC", val: mounted && countdown ? countdown.seconds : "--" },
              ].map((cell) => (
                <div key={cell.label} className="flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-bold tracking-[0.06em] tabular-nums text-white sm:text-3xl">
                    {cell.val}
                  </span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/45">
                    {cell.label}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Sculptural Waitlist Bar -> Flips into Engraved Founding Pass */}
          {gate.showEmailSignup ? (
            <div
              className={`mt-6 w-full max-w-xl ${isMinimalTypo ? "mx-auto" : ""}`}
            >
              {foundingSerial && submittedMsg && !errorMsg ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col justify-between gap-3 border border-[#E5D3B3]/40 bg-[#111114]/90 p-4 backdrop-blur-md sm:flex-row sm:items-center"
                >
                  <div>
                    <p
                      id="kx-gate-status"
                      aria-live="polite"
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{submittedMsg}</span>
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-2.5">
                      <span className="font-mono text-lg font-bold tracking-[0.18em] text-[#E5D3B3]">
                        {foundingSerial}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/50">
                        FOUNDING PASS
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => void handleCopyReferral()}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 bg-[#F5F2EC] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#070709] transition-opacity hover:opacity-90"
                  >
                    <Copy className="h-3 w-3" />
                    <span>{refCopied ? "Link Copied" : "Share Invite"}</span>
                  </button>
                </motion.div>
              ) : (
                <form
                  id="kx-gate-email-form"
                  onSubmit={handleLeadSubmit}
                  noValidate
                  className="space-y-2.5"
                >
                  <div className="flex flex-col gap-2 bg-white/[0.06] p-1.5 ring-1 ring-white/20 backdrop-blur-md sm:flex-row sm:items-stretch">
                    {isPriveMood ? (
                      <input
                        type="text"
                        suppressHydrationWarning
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="Name / @handle"
                        aria-label="Name or Instagram handle"
                        className="h-11 bg-transparent px-3.5 text-sm text-white placeholder:text-white/45 focus:outline-none sm:w-36 sm:border-r sm:border-white/15"
                      />
                    ) : null}
                    <input
                      id="kx-gate-email-input"
                      type="email"
                      suppressHydrationWarning
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email for priority entry"
                      aria-label="Email address for early notice"
                      className="h-11 flex-1 bg-transparent px-3.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
                    />
                    <button
                      id="kx-gate-email-submit"
                      type="submit"
                      suppressHydrationWarning
                      disabled={submitting}
                      style={{
                        backgroundColor: isPriveMood ? accentColor : "#F5F2EC",
                        color: "#070709",
                      }}
                      className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 px-6 font-mono text-[10px] font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      <span>
                        {submitting
                          ? "Reserving..."
                          : isPriveMood
                            ? "Request Invite"
                            : "Join Founding List"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {errorMsg ? (
                    <p
                      id="kx-gate-status"
                      aria-live="polite"
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-300"
                    >
                      {errorMsg}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          ) : null}

          {/* Cinema Film Preview Card Trigger */}
          {showTrailerButton ? (
            <div
              className={`mt-6 flex items-center gap-4 ${
                isMinimalTypo ? "justify-center" : ""
              }`}
            >
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setTrailerOpen(true)}
                className="group inline-flex cursor-pointer items-center gap-3.5 border border-white/15 bg-white/[0.04] p-1.5 pr-5 backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/[0.08]"
              >
                <span className="relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden bg-[#141418]">
                  <img
                    src="/images/v13-drops-shadow-runway.jpg"
                    alt=""
                    className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-white text-white" />
                  </span>
                </span>
                <span className="text-left">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                    Screen Campaign Film
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/55">
                    00:32 · House Manifesto &amp; Archive
                  </span>
                </span>
              </button>
            </div>
          ) : null}
        </div>

        {/* RIGHT COLUMN (5 cols): Interactive 3-Plate Magazine Lookbook Deck */}
        {!isMinimalTypo && !isSplitEditorial ? (
          <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end">
            <div className="relative h-[440px] w-[340px] xl:h-[490px] xl:w-[375px]">
              {editorialPlates.map((plate, idx) => {
                const offset =
                  (idx - activePlateIdx + editorialPlates.length) %
                  editorialPlates.length;
                const isFront = offset === 0;
                const isMid = offset === 1;
                const rotateDeg = isFront ? 0 : isMid ? 4.5 : -4;
                const translateX = isFront ? 0 : isMid ? 26 : -22;
                const translateY = isFront ? 0 : isMid ? 12 : 18;
                const scale = isFront ? 1 : isMid ? 0.93 : 0.88;
                const zIndex = isFront ? 30 : isMid ? 20 : 10;

                return (
                  <motion.button
                    key={plate.index}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActivePlateIdx(idx)}
                    aria-label={`Preview lookbook plate ${plate.index}: ${plate.title}`}
                    animate={{
                      rotate: rotateDeg,
                      x: translateX,
                      y: translateY,
                      scale,
                      opacity: isFront ? 1 : isMid ? 0.72 : 0.45,
                    }}
                    whileHover={isFront ? { y: -4 } : { scale: scale + 0.02 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 24,
                    }}
                    style={{ zIndex }}
                    className="group absolute inset-0 cursor-pointer overflow-hidden border border-white/20 bg-[#111114] text-left shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
                  >
                    <img
                      src={plate.image}
                      alt={plate.title}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-black/25" />

                    <div className="absolute top-4 right-4 left-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-white/85">
                      <span>{plate.tag}</span>
                      <span className="tabular-nums opacity-75">
                        {plate.index} / 03
                      </span>
                    </div>

                    <div className="absolute right-4 bottom-4 left-4">
                      <div className="font-editorial text-2xl italic leading-tight text-white">
                        {plate.title}
                      </div>
                      <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#E5D3B3]">
                        {plate.spec}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Quiet Interactive Plate Selector Pills */}
            <div className="mt-6 flex items-center gap-2">
              {editorialPlates.map((plate, idx) => {
                const active = idx === activePlateIdx;
                return (
                  <button
                    key={`dot-${plate.index}`}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActivePlateIdx(idx)}
                    className={`inline-flex h-7 cursor-pointer items-center gap-1.5 border px-2.5 font-mono text-[9px] uppercase tracking-[0.16em] transition-all ${
                      active
                        ? "border-white bg-white text-[#070709] font-bold"
                        : "border-white/20 bg-black/35 text-white/65 hover:border-white/55 hover:text-white"
                    }`}
                  >
                    <span>{plate.index}</span>
                    <span className="hidden xl:inline">
                      {idx === 0 ? "House" : idx === 1 ? "Core" : "Privé"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Quiet Architectural Ledger */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1480px] shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/55">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="text-white/85">
            01 · {coreConfig?.name || "KNITX Core"} ({gsmRangeLabel})
          </span>
          <span className="hidden opacity-30 sm:inline">/</span>
          <span className="text-[#E5D3B3]">
            02 · {priveConfig?.name || "KNITX Privé"} (By Invitation)
          </span>
        </div>
        <span>0% Deadstock · Crafted in India</span>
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
