"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Download,
  Film,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  cleanFlagshipText,
  formatDropEditionLabel,
} from "@/lib/flagship-media";
import {
  TRAILER_ACTS,
  TRAILER_DURATION,
  TrailerAudioEngine,
  formatTimecode,
  getActiveAct,
  loadTrailerImages,
  renderTrailerFrame,
  type TrailerAspect,
  type TrailerImageMap,
  type TrailerRenderConfig,
} from "@/lib/trailer-engine";
import type { DropCampaign } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FlagshipTrailerClientProps {
  drop: DropCampaign;
}

const HARDCODED_COUNT_PATTERN =
  /\b(10\s*pieces|10\s*silhouettes|1[–-]4\s*units|3[–-]4\s*units|five\s*revealed|five\s*sealed|5\s*revealed|5\s*veiled)\b/i;

const INITIAL_POSTER_TIME = 9.95;

type BrandPngVariant =
  | "wordmark-light"
  | "wordmark-dark"
  | "wordmark-transparent-dark"
  | "wordmark-transparent-light"
  | "icon-dark"
  | "icon-light";

function pickRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9",
    "video/webm",
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    if (MediaRecorder.isTypeSupported(candidates[i])) {
      return candidates[i];
    }
  }
  return undefined;
}

export default function FlagshipTrailerClient({
  drop,
}: FlagshipTrailerClientProps) {
  const { config } = useStorefrontConfig();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imagesRef = useRef<TrailerImageMap>({});
  const audioRef = useRef<TrailerAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const exportChunksRef = useRef<Blob[]>([]);
  const exportCancelledRef = useRef<boolean>(false);

  const timeRef = useRef<number>(INITIAL_POSTER_TIME);
  const hasStartedRef = useRef<boolean>(false);

  const [aspect, setAspect] = useState<TrailerAspect>("16:9");
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [displayTime, setDisplayTime] = useState<number>(INITIAL_POSTER_TIME);
  const [eqBars, setEqBars] = useState<number[]>(() =>
    new Array<number>(12).fill(0.08)
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const brandName = (config.brandName || "KNITX").toUpperCase();
  const accentColor = config.accentColor || "#E11D2E";
  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || drop.dropNumber
  );

  const renderConfig = useMemo<TrailerRenderConfig>(() => {
    const rawSub = config.heroSubtitle || drop.subtitle;
    const safeSub = HARDCODED_COUNT_PATTERN.test(rawSub)
      ? "Numbered Indian streetwear cut to order. One-of-one collector works and strictly limited small-batch editions."
      : cleanFlagshipText(rawSub);

    return {
      brandName,
      accentColor,
      editionLabel,
      dropTitle: cleanFlagshipText(
        config.heroTitleOverride || config.activeDropTitle || drop.title
      ),
      dropSubtitle: safeSub,
      coreTitle: cleanFlagshipText(config.coreTitle || "KNITX CORE"),
      coreLaunchOffsetDays: config.coreLaunchOffsetDays || 14,
    };
  }, [
    brandName,
    accentColor,
    editionLabel,
    config.heroSubtitle,
    config.heroTitleOverride,
    config.activeDropTitle,
    config.coreTitle,
    config.coreLaunchOffsetDays,
    drop.subtitle,
    drop.title,
  ]);

  const activeAct = useMemo(
    () => getActiveAct(hasStarted ? displayTime : 0),
    [hasStarted, displayTime]
  );

  const paintFrame = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const targetW = aspect === "9:16" ? 1080 : 1920;
      const targetH = aspect === "9:16" ? 1920 : 1080;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      renderTrailerFrame(ctx, targetW, targetH, t, imagesRef.current, renderConfig);
    },
    [aspect, renderConfig]
  );

  // Initialize images, fonts & audio engine once on client mount
  useEffect(() => {
    let active = true;
    const engine = new TrailerAudioEngine();
    audioRef.current = engine;

    const init = async () => {
      const [loadedImages] = await Promise.all([
        loadTrailerImages(),
        typeof document !== "undefined" && document.fonts
          ? document.fonts.ready.catch(() => undefined)
          : Promise.resolve(),
      ]);
      if (!active) return;
      imagesRef.current = loadedImages;
      setAssetsReady(true);
      paintFrame(hasStartedRef.current ? timeRef.current : INITIAL_POSTER_TIME);
    };

    void init();

    return () => {
      active = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore recorder stop errors during unmount
        }
      }
      engine.dispose();
    };
  }, [paintFrame]);

  // Repaint frame whenever aspect ratio or storefront config updates while paused
  useEffect(() => {
    if (!isPlaying) {
      paintFrame(hasStarted ? timeRef.current : INITIAL_POSTER_TIME);
    }
  }, [aspect, renderConfig, isPlaying, hasStarted, paintFrame]);

  // Listen to fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Main 60fps requestAnimationFrame playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let lastNow = performance.now();
    let lastUiSync = lastNow;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      let nextTime = timeRef.current + dt;
      if (nextTime >= TRAILER_DURATION) {
        nextTime = TRAILER_DURATION;
        timeRef.current = nextTime;
        paintFrame(nextTime);
        setDisplayTime(nextTime);
        setIsPlaying(false);
        audioRef.current?.stop();
        setEqBars(new Array<number>(12).fill(0.08));

        if (
          isExporting &&
          recorderRef.current &&
          recorderRef.current.state === "recording"
        ) {
          setExportProgress(100);
          recorderRef.current.stop();
        }
        return;
      }

      timeRef.current = nextTime;
      paintFrame(nextTime);

      if (now - lastUiSync >= 50) {
        lastUiSync = now;
        setDisplayTime(nextTime);
        if (audioRef.current) {
          setEqBars(audioRef.current.getFrequencyBars(12));
        }
        if (isExporting) {
          setExportProgress(
            Math.min(99, Math.round((nextTime / TRAILER_DURATION) * 100))
          );
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, isExporting, paintFrame]);

  const startFromTime = useCallback(
    (seekSec: number) => {
      const clamped = Math.max(0, Math.min(TRAILER_DURATION - 0.05, seekSec));
      hasStartedRef.current = true;
      setHasStarted(true);
      timeRef.current = clamped;
      setDisplayTime(clamped);
      paintFrame(clamped);
      audioRef.current?.setMuted(isMuted);
      audioRef.current?.start(clamped);
      setIsPlaying(true);
    },
    [isMuted, paintFrame]
  );

  const handleTogglePlay = useCallback(() => {
    if (isExporting) return;
    if (isPlaying) {
      setIsPlaying(false);
      audioRef.current?.stop();
      setEqBars(new Array<number>(12).fill(0.08));
      return;
    }

    if (!hasStartedRef.current || timeRef.current >= TRAILER_DURATION - 0.1) {
      startFromTime(0);
    } else {
      startFromTime(timeRef.current);
    }
  }, [isExporting, isPlaying, startFromTime]);

  const handleRestart = useCallback(() => {
    if (isExporting) return;
    startFromTime(0);
  }, [isExporting, startFromTime]);

  const handleSeek = useCallback(
    (newTime: number) => {
      if (isExporting) return;
      const clamped = Math.max(0, Math.min(TRAILER_DURATION, newTime));
      hasStartedRef.current = true;
      setHasStarted(true);
      timeRef.current = clamped;
      setDisplayTime(clamped);
      paintFrame(clamped);
      if (isPlaying) {
        audioRef.current?.seek(clamped);
      }
    },
    [isExporting, isPlaying, paintFrame]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  }, []);

  const handleCancelExport = useCallback(() => {
    exportCancelledRef.current = true;
    setIsExporting(false);
    setIsPlaying(false);
    setExportProgress(0);
    audioRef.current?.stop();
    if (recorderRef.current && recorderRef.current.state === "recording") {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setExportStatus("Export cancelled.");
  }, []);

  const handleExportVideo = useCallback(() => {
    if (isExporting) return;
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setExportStatus(
        "Direct .webm export is unsupported in this browser. Open in desktop Chrome or Edge to export the video master."
      );
      return;
    }

    exportCancelledRef.current = false;
    setExportStatus("");
    setExportProgress(0);
    setIsExporting(true);

    // Prepare timeline cleanly from 0.0s before recording starts
    hasStartedRef.current = true;
    setHasStarted(true);
    timeRef.current = 0;
    setDisplayTime(0);
    paintFrame(0);

    audioRef.current?.setMuted(isMuted);
    audioRef.current?.start(0);

    const videoStream = canvas.captureStream(60);
    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    const audioTrack = audioRef.current?.getExportAudioTrack();
    if (audioTrack) {
      tracks.push(audioTrack);
    }

    const combinedStream = new MediaStream(tracks);
    const mimeType = pickRecorderMimeType();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(combinedStream, {
            mimeType,
            videoBitsPerSecond: 10_000_000,
          })
        : new MediaRecorder(combinedStream);
    } catch {
      setIsExporting(false);
      audioRef.current?.stop();
      setExportStatus("Unable to initialize MediaRecorder in this browser.");
      return;
    }

    exportChunksRef.current = [];
    recorderRef.current = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        exportChunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = () => {
      setIsExporting(false);
      if (exportCancelledRef.current) {
        exportChunksRef.current = [];
        return;
      }
      const blob = new Blob(exportChunksRef.current, {
        type: mimeType || "video/webm",
      });
      exportChunksRef.current = [];
      if (blob.size === 0) {
        setExportStatus("Recorded video buffer was empty.");
        return;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const aspectSlug = aspect === "9:16" ? "reels-9x16" : "cinema-16x9";
      const fileSlug = `${brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${editionLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${aspectSlug}.webm`;
      a.href = url;
      a.download = fileSlug;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setExportStatus(`Downloaded ${fileSlug}`);
    };

    recorder.start(250);
    setIsPlaying(true);
  }, [isExporting, paintFrame, isMuted, aspect, brandName, editionLabel]);

  const handleDownloadBrandPng = useCallback(
    async (variant: BrandPngVariant, filename: string) => {
      if (typeof document === "undefined") return;
      if (document.fonts) {
        await document.fonts.ready.catch(() => undefined);
      }

      const canvas = document.createElement("canvas");
      const isIcon = variant === "icon-dark" || variant === "icon-light";
      canvas.width = isIcon ? 2048 : 2400;
      canvas.height = isIcon ? 2048 : 750;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;

      // Background fill
      if (variant === "wordmark-dark" || variant === "icon-dark") {
        ctx.fillStyle = "#050506";
        ctx.fillRect(0, 0, w, h);
      } else if (variant === "wordmark-light" || variant === "icon-light") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.clearRect(0, 0, w, h);
      }

      const ink =
        variant === "wordmark-dark" ||
        variant === "wordmark-transparent-light" ||
        variant === "icon-dark"
          ? "#FFFFFF"
          : "#000000";

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";

      if (isIcon) {
        const fontSize = 720;
        ctx.font = `800 ${fontSize}px "Syne", "Space Grotesk", sans-serif`;
        const metrics = ctx.measureText("KX");
        const sq = 92;
        const gap = 46;
        const totalW = sq + gap + metrics.width;
        const startX = (w - totalW) / 2;

        ctx.fillStyle = accentColor;
        ctx.fillRect(startX, h / 2 - fontSize * 0.34, sq, sq);

        ctx.fillStyle = ink;
        ctx.fillText("KX", startX + sq + gap, h / 2 + 24);
      } else {
        const fontSize = 310;
        ctx.font = `800 ${fontSize}px "Syne", "Space Grotesk", sans-serif`;
        const metrics = ctx.measureText(brandName);
        const sq = 54;
        const gap = 58;
        const totalW = sq + gap + metrics.width;
        const startX = (w - totalW) / 2;

        ctx.fillStyle = accentColor;
        ctx.fillRect(startX, h / 2 - sq / 2, sq, sq);

        ctx.fillStyle = ink;
        ctx.fillText(brandName, startX + sq + gap, h / 2 + 10);
      }

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setCopiedKey(variant);
        setTimeout(() => setCopiedKey(null), 1800);
      }, "image/png");
    },
    [accentColor, brandName]
  );

  const progressPct = Math.round((displayTime / TRAILER_DURATION) * 100);

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-black">
      {/* =================================================================== */}
      {/* TOP GALLERY FILM HEADER                                             */}
      {/* =================================================================== */}
      <section className="border-b border-black/10 bg-white pt-10 pb-8 sm:pt-14 sm:pb-10">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-2 w-2"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#666666]">
                  {editionLabel} · OFFICIAL CAMPAIGN FILM · 00:36
                </span>
              </div>

              <h1 className="mt-3 font-poster text-5xl leading-[0.9] tracking-[0.01em] text-black uppercase sm:text-7xl">
                CAMPAIGN FILM
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#666666] sm:text-base">
                Interactive 60fps runway film scored live at 124 BPM. Switch
                between 16:9 Cinema and 9:16 Reels, scrub any act, or export a
                ready-to-post video master alongside official {brandName} logo
                &amp; icon files.
              </p>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                suppressHydrationWarning
                disabled={isExporting}
                onClick={() => setAspect("16:9")}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-50",
                  aspect === "16:9"
                    ? "border-black bg-black text-white"
                    : "border-black/15 bg-white text-black hover:border-black"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>16:9 CINEMA</span>
              </button>

              <button
                type="button"
                suppressHydrationWarning
                disabled={isExporting}
                onClick={() => setAspect("9:16")}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-50",
                  aspect === "9:16"
                    ? "border-black bg-black text-white"
                    : "border-black/15 bg-white text-black hover:border-black"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>9:16 REELS</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* INTERACTIVE CINEMA STAGE & CONTROL DECK                             */}
      {/* =================================================================== */}
      <section className="border-b border-black/10 bg-[#F4F4F5] py-8 sm:py-12">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div
            ref={stageRef}
            className="border border-black/15 bg-[#050506] text-white shadow-sm"
          >
            {/* Video Canvas Stage */}
            <div className="relative flex w-full items-center justify-center bg-[#050506]">
              <div
                className={cn(
                  "relative w-full overflow-hidden bg-[#050506]",
                  aspect === "16:9"
                    ? "aspect-video"
                    : "mx-auto my-4 max-w-[390px] border border-white/10 aspect-[9/16]"
                )}
              >
                <canvas
                  ref={canvasRef}
                  width={aspect === "9:16" ? 1080 : 1920}
                  height={aspect === "9:16" ? 1920 : 1080}
                  onClick={handleTogglePlay}
                  aria-label={`${brandName} interactive campaign film canvas`}
                  className="block h-full w-full cursor-pointer object-contain"
                />

                {/* Initial Click-to-Play Overlay */}
                {!hasStarted && !isPlaying && !isExporting ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-6 text-center backdrop-blur-[1px]">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => startFromTime(0)}
                      className="group inline-flex min-h-[54px] items-center gap-3 border border-white/80 bg-black/85 px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-all hover:bg-white hover:text-black sm:px-8"
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: accentColor }}
                        className="h-2 w-2 transition-transform group-hover:scale-125"
                      />
                      <Play className="h-4 w-4 fill-current" />
                      <span>PLAY CAMPAIGN FILM · 00:36 · WITH SOUND</span>
                    </button>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
                      {assetsReady
                        ? `${aspect === "9:16" ? "1080×1920 REELS MASTER" : "1920×1080 CINEMA MASTER"} READY`
                        : "LOADING CAMPAIGN PHOTOGRAPHY..."}
                    </p>
                  </div>
                ) : null}

                {/* Live Export Progress Overlay */}
                {isExporting ? (
                  <div className="pointer-events-auto absolute inset-x-4 bottom-4 border border-white/20 bg-black/90 p-4 backdrop-blur-md sm:inset-x-8 sm:bottom-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: accentColor }}
                          className="h-2 w-2 animate-pulse"
                        />
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                          RENDERING {aspect} MASTER · {exportProgress}%
                        </span>
                      </div>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={handleCancelExport}
                        className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white hover:bg-white hover:text-black"
                      >
                        <X className="h-3 w-3" />
                        <span>CANCEL</span>
                      </button>
                    </div>
                    <div className="mt-2.5 h-1 w-full bg-white/15">
                      <div
                        style={{
                          width: `${exportProgress}%`,
                          backgroundColor: accentColor,
                        }}
                        className="h-full transition-all duration-150"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Scrubber & Control Deck */}
            <div className="border-t border-white/10 bg-[#0A0A0C] px-4 py-4 sm:px-6">
              {/* Interactive 8-Act Scrubber */}
              <div className="relative mb-4">
                <div className="relative h-2 w-full bg-white/15">
                  <div
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: accentColor,
                    }}
                    className="h-full"
                  />
                  {TRAILER_ACTS.slice(1).map((act) => (
                    <span
                      key={act.id}
                      aria-hidden="true"
                      style={{
                        left: `${(act.start / TRAILER_DURATION) * 100}%`,
                      }}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/40"
                    />
                  ))}
                </div>
                <input
                  type="range"
                  suppressHydrationWarning
                  aria-label="Seek campaign film timeline"
                  min={0}
                  max={TRAILER_DURATION}
                  step={0.05}
                  disabled={isExporting}
                  value={displayTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="absolute inset-0 h-5 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Left Transport Controls */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={isExporting}
                    onClick={handleTogglePlay}
                    className="inline-flex min-h-[42px] items-center gap-2 bg-white px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-white/85 disabled:opacity-50"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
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
                    disabled={isExporting}
                    onClick={handleRestart}
                    aria-label="Restart film"
                    className="inline-flex min-h-[42px] items-center justify-center border border-white/20 px-3 py-2 text-white transition-colors hover:border-white disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>

                  <div className="ml-1 flex flex-col">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-white tabular-nums">
                      {formatTimecode(displayTime)} / {formatTimecode(TRAILER_DURATION)}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/60">
                      ACT {activeAct.index} · {activeAct.title}
                    </span>
                  </div>
                </div>

                {/* Right Audio EQ, Fullscreen & Export Controls */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleToggleMute}
                    aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
                    className="inline-flex min-h-[42px] items-center gap-2.5 border border-white/20 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:border-white"
                  >
                    {isMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-white/60" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden items-end gap-[2px] sm:inline-flex h-3.5">
                      {eqBars.map((val, i) => (
                        <span
                          key={i}
                          style={{
                            height: `${Math.round((isMuted ? 0.15 : val) * 14)}px`,
                            backgroundColor:
                              isPlaying && !isMuted && i % 4 === 0
                                ? accentColor
                                : "#FFFFFF",
                          }}
                          className="w-[2px] transition-all duration-75"
                        />
                      ))}
                    </span>
                  </button>

                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleToggleFullscreen}
                    aria-label={
                      isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                    }
                    className="inline-flex min-h-[42px] items-center justify-center border border-white/20 px-3 py-2 text-white transition-colors hover:border-white"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    suppressHydrationWarning
                    disabled={isExporting}
                    onClick={handleExportVideo}
                    style={{
                      backgroundColor: isExporting ? "#27272A" : accentColor,
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {isExporting
                        ? `RECORDING ${exportProgress}%`
                        : "EXPORT VIDEO (.WEBM)"}
                    </span>
                  </button>
                </div>
              </div>

              {exportStatus ? (
                <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75">
                  {exportStatus}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 8-ACT DIRECTOR'S STORYBOARD                                         */}
      {/* =================================================================== */}
      <section className="border-b border-black/10 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2">
                <Film className="h-3.5 w-3.5 text-black" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
                  DIRECTOR&apos;S STORYBOARD
                </span>
              </div>
              <h2 className="mt-2 font-syne text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                8 CHOREOGRAPHED ACTS
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              CLICK ANY ACT TO JUMP &amp; PLAY IMMEDIATELY
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRAILER_ACTS.map((act) => {
              const isCurrent = hasStarted && activeAct.id === act.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  suppressHydrationWarning
                  disabled={isExporting}
                  onClick={() => startFromTime(act.start + 0.05)}
                  style={
                    isCurrent ? { borderColor: accentColor } : undefined
                  }
                  className={cn(
                    "group flex flex-col justify-between border p-5 text-left transition-all disabled:opacity-50",
                    isCurrent
                      ? "bg-[#050506] text-white"
                      : "border-black/10 bg-[#F4F4F5] text-black hover:border-black"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "font-mono text-[10px] font-semibold uppercase tracking-[0.18em]",
                          isCurrent ? "text-white/75" : "text-[#666666]"
                        )}
                      >
                        ACT {act.index} · {act.start.toFixed(1)}S – {act.end.toFixed(1)}S
                      </span>
                      {isCurrent ? (
                        <span
                          style={{ backgroundColor: accentColor }}
                          className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white"
                        >
                          PLAYING
                        </span>
                      ) : (
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#666666]">
                          {act.theme === "dark" ? "OBSIDIAN" : "GALLERY"}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-syne text-base font-extrabold uppercase tracking-tight">
                      {act.title}
                    </h3>
                  </div>

                  <p
                    className={cn(
                      "mt-3 font-mono text-[10px] leading-relaxed uppercase tracking-[0.14em]",
                      isCurrent ? "text-white/75" : "text-[#666666]"
                    )}
                  >
                    {act.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BRAND PRESS KIT: OFFICIAL KNITX LOGO & ICON DOWNLOADS               */}
      {/* =================================================================== */}
      <section className="border-b border-black/10 bg-[#F4F4F5] py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-1.5 w-1.5"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
                  OFFICIAL BRAND IDENTITY KIT
                </span>
              </div>
              <h2 className="mt-2 font-syne text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                {brandName} LOGOS &amp; MONOGRAM ICONS
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              INSTANT VECTOR (.SVG) &amp; 2400PX HIGH-RES (.PNG) DOWNLOADS
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* 1. Primary Wordmark Light */}
            <div className="flex flex-col justify-between border border-black/10 bg-white p-5">
              <div>
                <div className="flex h-36 items-center justify-center border border-black/10 bg-white p-6">
                  <div className="inline-flex items-center gap-3">
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="h-3 w-3"
                    />
                    <span className="font-syne text-3xl font-extrabold uppercase tracking-[0.22em] text-black">
                      {brandName}
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-syne text-sm font-bold uppercase">
                  PRIMARY WORDMARK · GALLERY WHITE
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  2400×750 PNG · SCALABLE VECTOR SVG
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "wordmark-light",
                      "knitx-logo-light-2400w.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-black px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-black/85"
                >
                  {copiedKey === "wordmark-light" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>PNG (2400PX)</span>
                </button>
                <a
                  href="/images/brand/knitx-logo-light.svg"
                  download="knitx-logo-light.svg"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black hover:border-black"
                >
                  <Download className="h-3 w-3" />
                  <span>SVG</span>
                </a>
              </div>
            </div>

            {/* 2. Primary Wordmark Dark */}
            <div className="flex flex-col justify-between border border-black/10 bg-white p-5">
              <div>
                <div className="flex h-36 items-center justify-center bg-[#050506] p-6">
                  <div className="inline-flex items-center gap-3">
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="h-3 w-3"
                    />
                    <span className="font-syne text-3xl font-extrabold uppercase tracking-[0.22em] text-white">
                      {brandName}
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-syne text-sm font-bold uppercase">
                  PRIMARY WORDMARK · OBSIDIAN DARK
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  2400×750 PNG · SCALABLE VECTOR SVG
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "wordmark-dark",
                      "knitx-logo-dark-2400w.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-black px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-black/85"
                >
                  {copiedKey === "wordmark-dark" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>PNG (2400PX)</span>
                </button>
                <a
                  href="/images/brand/knitx-logo-dark.svg"
                  download="knitx-logo-dark.svg"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black hover:border-black"
                >
                  <Download className="h-3 w-3" />
                  <span>SVG</span>
                </a>
              </div>
            </div>

            {/* 3. Transparent Wordmarks for Reels & Thumbnails */}
            <div className="flex flex-col justify-between border border-black/10 bg-white p-5">
              <div>
                <div className="flex h-36 items-center justify-center border border-black/10 bg-[linear-gradient(45deg,#f4f4f5_25%,transparent_25%,transparent_75%,#f4f4f5_75%,#f4f4f5),linear-gradient(45deg,#f4f4f5_25%,transparent_25%,transparent_75%,#f4f4f5_75%,#f4f4f5)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-6">
                  <div className="inline-flex items-center gap-3">
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="h-3 w-3"
                    />
                    <span className="font-syne text-3xl font-extrabold uppercase tracking-[0.22em] text-black">
                      {brandName}
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-syne text-sm font-bold uppercase">
                  TRANSPARENT WORDMARK OVERLAYS
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  ALPHA PNG · REELS &amp; EDITORIAL OVERLAYS
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "wordmark-transparent-dark",
                      "knitx-logo-transparent-black.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-black px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-black/85"
                >
                  <Download className="h-3 w-3" />
                  <span>BLACK INK PNG</span>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "wordmark-transparent-light",
                      "knitx-logo-transparent-white.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black hover:border-black"
                >
                  <Download className="h-3 w-3" />
                  <span>WHITE INK PNG</span>
                </button>
              </div>
            </div>

            {/* 4. Monogram Icon Dark */}
            <div className="flex flex-col justify-between border border-black/10 bg-white p-5">
              <div>
                <div className="flex h-36 items-center justify-center bg-[#050506] p-6">
                  <div className="inline-flex items-start gap-2">
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="mt-1.5 h-3 w-3"
                    />
                    <span className="font-syne text-4xl font-extrabold tracking-tight text-white">
                      KX
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-syne text-sm font-bold uppercase">
                  MONOGRAM ICON · OBSIDIAN (1:1)
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  2048×2048 PNG · AVATAR, FAVICON &amp; WOVEN TAG
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "icon-dark",
                      "knitx-icon-dark-2048.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-black px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-black/85"
                >
                  {copiedKey === "icon-dark" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>PNG (2048PX)</span>
                </button>
                <a
                  href="/images/brand/knitx-icon-dark.svg"
                  download="knitx-icon-dark.svg"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black hover:border-black"
                >
                  <Download className="h-3 w-3" />
                  <span>SVG</span>
                </a>
              </div>
            </div>

            {/* 5. Monogram Icon Light */}
            <div className="flex flex-col justify-between border border-black/10 bg-white p-5">
              <div>
                <div className="flex h-36 items-center justify-center border border-black/10 bg-white p-6">
                  <div className="inline-flex items-start gap-2">
                    <span
                      style={{ backgroundColor: accentColor }}
                      className="mt-1.5 h-3 w-3"
                    />
                    <span className="font-syne text-4xl font-extrabold tracking-tight text-black">
                      KX
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-syne text-sm font-bold uppercase">
                  MONOGRAM ICON · GALLERY WHITE (1:1)
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  2048×2048 PNG · AVATAR, FAVICON &amp; WOVEN TAG
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    void handleDownloadBrandPng(
                      "icon-light",
                      "knitx-icon-light-2048.png"
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-black px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-black/85"
                >
                  {copiedKey === "icon-light" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>PNG (2048PX)</span>
                </button>
                <a
                  href="/images/brand/knitx-icon-light.svg"
                  download="knitx-icon-light.svg"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-black hover:border-black"
                >
                  <Download className="h-3 w-3" />
                  <span>SVG</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BOTTOM ACTION STRIP                                                 */}
      {/* =================================================================== */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
              {editionLabel} · {renderConfig.dropTitle}
            </p>
            <h2 className="mt-2 font-syne text-2xl font-extrabold uppercase tracking-tight">
              READY TO ENTER THE EDITION?
            </h2>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/#waitlist"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-black px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-85"
            >
              <span>JOIN WAITLIST</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/drops"
              className="inline-flex min-h-[46px] items-center justify-center border border-black px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-black hover:text-white"
            >
              ENTER CURRENT DROP
            </Link>
            {config.coreEnabled ? (
              <Link
                href="/core"
                className="inline-flex min-h-[46px] items-center justify-center border border-black/20 px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-black transition-colors hover:border-black"
              >
                EXPLORE {renderConfig.coreTitle}
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
