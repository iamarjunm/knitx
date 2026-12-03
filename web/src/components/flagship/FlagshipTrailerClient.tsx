"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Film,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Smartphone,
  Square,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  THEME_PRESETS,
  type ThemePresetId,
} from "@/lib/core-catalog";
import {
  cleanFlagshipText,
  formatDropEditionLabel,
} from "@/lib/flagship-media";
import {
  CAMPAIGN_CUTS,
  TRAILER_SFX_LIST,
  TrailerAudioEngine,
  formatTimecode,
  getActiveAct,
  getCampaignCutMeta,
  getCutActs,
  getCutDuration,
  getTrailerCanvasDimensions,
  loadTrailerImages,
  previewSfx,
  renderTrailerFrame,
  type CampaignCutId,
  type TrailerAspect,
  type TrailerBackgroundStyle,
  type TrailerImageMap,
  type TrailerRenderConfig,
  type TrailerSfxName,
  type TrailerSoundProfile,
} from "@/lib/trailer-engine";
import type { DropCampaign } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FlagshipTrailerClientProps {
  drop: DropCampaign;
}

const HARDCODED_COUNT_PATTERN =
  /\b(10\s*pieces|10\s*silhouettes|1[–-]4\s*units|3[–-]4\s*units|five\s*revealed|five\s*sealed|5\s*revealed|5\s*veiled)\b/i;

const INITIAL_POSTER_TIME = 6.2;

type BrandPngVariant =
  | "wordmark-light"
  | "wordmark-dark"
  | "wordmark-transparent-dark"
  | "wordmark-transparent-light"
  | "icon-dark"
  | "icon-light";

const SOUND_PROFILE_OPTIONS: Array<{
  id: TrailerSoundProfile;
  label: string;
}> = [
  { id: "auto", label: "AUTO (PER CUT)" },
  { id: "cinema_brass", label: "CINEMA BRASS" },
  { id: "dark_glitch", label: "DARK GLITCH" },
  { id: "hyper_808", label: "HYPER 808" },
  { id: "festive_perc", label: "FESTIVE PERC" },
  { id: "luxury_ambient", label: "LUXURY AMBIENT" },
];

const PREVIEW_THEME_OPTIONS: Array<{
  id: "live" | keyof typeof THEME_PRESETS;
  label: string;
}> = [
  { id: "live", label: "ACTIVE STORE THEME" },
  { id: "signature", label: "SIGNATURE" },
  { id: "christmas", label: "CHRISTMAS" },
  { id: "new_year", label: "NEW YEAR" },
  { id: "holi", label: "HOLI" },
  { id: "diwali", label: "DIWALI" },
  { id: "monsoon_noir", label: "MONSOON NOIR" },
  { id: "desert_travertine", label: "DESERT TRAVERTINE" },
  { id: "cyber_obsidian", label: "CYBER OBSIDIAN" },
];

const BACKGROUND_STYLE_OPTIONS: Array<{
  id: TrailerBackgroundStyle;
  label: string;
}> = [
  { id: "editorial_photo", label: "EDITORIAL PHOTO" },
  { id: "monochrome_noir", label: "MONOCHROME NOIR" },
  { id: "gallery_minimal", label: "GALLERY MINIMAL" },
  { id: "theme_studio", label: "THEME STUDIO" },
];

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
  const { config, resolvedVisuals } = useStorefrontConfig();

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

  const [cutId, setCutId] = useState<CampaignCutId>(
    config.campaignStudio?.featuredCut || "knitx_manifesto"
  );
  const [aspect, setAspect] = useState<TrailerAspect>("16:9");
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [displayTime, setDisplayTime] = useState<number>(INITIAL_POSTER_TIME);
  const [eqBars, setEqBars] = useState<number[]>(() =>
    new Array<number>(24).fill(0.08)
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Director FX & Audio Controls
  const [soundProfile, setSoundProfile] = useState<TrailerSoundProfile>("auto");
  const [backgroundStyle, setBackgroundStyle] =
    useState<TrailerBackgroundStyle>("editorial_photo");
  const [shaderIntensity, setShaderIntensity] = useState<number>(1.0);
  const [chromaticAmount, setChromaticAmount] = useState<number>(0.45);
  const [grainAmount, setGrainAmount] = useState<number>(0.35);
  const [beatFlash, setBeatFlash] = useState<number>(0.85);
  const [headlineOverride, setHeadlineOverride] = useState<string>(
    config.campaignStudio?.customHeadlineOverride || ""
  );
  const [ctaOverride, setCtaOverride] = useState<string>(
    config.campaignStudio?.customCtaLabel || ""
  );
  const [previewTheme, setPreviewTheme] = useState<
    "live" | keyof typeof THEME_PRESETS
  >("live");
  const [pressKitOpen, setPressKitOpen] = useState<boolean>(false);
  const [activePad, setActivePad] = useState<TrailerSfxName | null>(null);

  const cutMeta = useMemo(() => getCampaignCutMeta(cutId), [cutId]);
  const cutActs = useMemo(() => getCutActs(cutId), [cutId]);
  const cutDuration = useMemo(() => getCutDuration(cutId), [cutId]);

  const effectiveTheme = useMemo(() => {
    if (previewTheme === "live") {
      return {
        presetId: resolvedVisuals.presetId as ThemePresetId,
        palette: resolvedVisuals.palette,
        ambientEffect: resolvedVisuals.ambientEffect,
      };
    }
    const preset = THEME_PRESETS[previewTheme];
    return {
      presetId: previewTheme as ThemePresetId,
      palette: preset.palette,
      ambientEffect: preset.defaultAmbient,
    };
  }, [previewTheme, resolvedVisuals]);

  const brandName = (config.brandName || "KNITX").toUpperCase();
  const accentColor =
    effectiveTheme.palette.accent || config.accentColor || "#111113";
  const editionLabel = formatDropEditionLabel(
    config.activeDropNumber || drop.dropNumber
  );

  const renderConfig = useMemo<TrailerRenderConfig>(() => {
    const rawSub = config.heroSubtitle || drop.subtitle;
    const safeSub = HARDCODED_COUNT_PATTERN.test(rawSub)
      ? "Heavyweight Indian essentials and limited-edition silhouettes cut to order."
      : cleanFlagshipText(rawSub);

    return {
      brandName,
      accentColor,
      editionLabel,
      dropTitle: cleanFlagshipText(
        config.heroTitleOverride || config.activeDropTitle || drop.title
      ),
      dropSubtitle: safeSub,
      coreTitle: cleanFlagshipText(
        config.coreStore?.title || config.coreTitle || "KNITX CORE"
      ),
      cutId,
      backgroundStyle,
      corePalette: config.coreStore?.palette,
      themePalette: effectiveTheme.palette,
      themePreset: effectiveTheme.presetId,
      ambientEffect: effectiveTheme.ambientEffect,
      seasonalBadgeText: resolvedVisuals.seasonalBadgeText,
      allowDropsClearPhotosInTeasers: Boolean(
        config.campaignStudio?.allowDropsClearPhotosInTeasers
      ),
      customHeadlineOverride: headlineOverride.trim() || undefined,
      customCtaLabel: ctaOverride.trim() || undefined,
      shaderIntensity,
      chromaticAmount,
      grainAmount,
      beatFlash,
      soundProfile,
    };
  }, [
    brandName,
    accentColor,
    editionLabel,
    config.heroSubtitle,
    config.heroTitleOverride,
    config.activeDropTitle,
    config.coreStore?.title,
    config.coreStore?.palette,
    config.coreTitle,
    config.campaignStudio?.allowDropsClearPhotosInTeasers,
    drop.subtitle,
    drop.title,
    cutId,
    backgroundStyle,
    effectiveTheme,
    resolvedVisuals.seasonalBadgeText,
    headlineOverride,
    ctaOverride,
    shaderIntensity,
    chromaticAmount,
    grainAmount,
    beatFlash,
    soundProfile,
  ]);

  const activeAct = useMemo(
    () => getActiveAct(hasStarted ? displayTime : 0, cutId),
    [hasStarted, displayTime, cutId]
  );

  const canvasDims = useMemo(() => getTrailerCanvasDimensions(aspect), [aspect]);

  const paintFrame = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const { width: targetW, height: targetH } =
        getTrailerCanvasDimensions(aspect);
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
          // Ignore recorder stop errors
        }
      }
      engine.dispose();
    };
  }, [paintFrame]);

  // Repaint frame whenever aspect ratio, FX sliders, or theme preview updates while paused
  useEffect(() => {
    if (!isPlaying) {
      paintFrame(hasStarted ? timeRef.current : INITIAL_POSTER_TIME);
    }
  }, [aspect, renderConfig, isPlaying, hasStarted, paintFrame]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Main 60fps playback loop with 24-bar EQ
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
      if (nextTime >= cutDuration) {
        nextTime = cutDuration;
        timeRef.current = nextTime;
        paintFrame(nextTime);
        setDisplayTime(nextTime);
        setIsPlaying(false);
        audioRef.current?.stop();
        setEqBars(new Array<number>(24).fill(0.08));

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

      if (now - lastUiSync >= 42) {
        lastUiSync = now;
        setDisplayTime(nextTime);
        if (audioRef.current) {
          setEqBars(audioRef.current.getFrequencyBars(24));
        }
        if (isExporting) {
          setExportProgress(
            Math.min(99, Math.round((nextTime / cutDuration) * 100))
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
  }, [isPlaying, isExporting, cutDuration, paintFrame]);

  const startFromTime = useCallback(
    (seekSec: number) => {
      const clamped = Math.max(0, Math.min(cutDuration - 0.05, seekSec));
      hasStartedRef.current = true;
      setHasStarted(true);
      timeRef.current = clamped;
      setDisplayTime(clamped);
      paintFrame(clamped);
      audioRef.current?.setMuted(isMuted);
      audioRef.current?.setSoundProfile(soundProfile);
      audioRef.current?.start(clamped, cutId);
      setIsPlaying(true);
    },
    [cutDuration, cutId, isMuted, soundProfile, paintFrame]
  );

  const handleSelectCut = useCallback(
    (nextCut: CampaignCutId) => {
      if (isExporting) return;
      setCutId(nextCut);
      setIsPlaying(false);
      audioRef.current?.stop();
      audioRef.current?.setCut(nextCut);
      const nextDur = getCutDuration(nextCut);
      const previewTime = Math.min(5.2, Math.max(0, nextDur * 0.22));
      hasStartedRef.current = false;
      setHasStarted(false);
      timeRef.current = previewTime;
      setDisplayTime(previewTime);
    },
    [isExporting]
  );

  const handleSoundProfileChange = (nextProfile: TrailerSoundProfile) => {
    setSoundProfile(nextProfile);
    audioRef.current?.setSoundProfile(nextProfile);
  };

  const handleAuditionSfx = (sfx: TrailerSfxName) => {
    setActivePad(sfx);
    previewSfx(sfx, audioRef.current || undefined);
    window.setTimeout(() => {
      setActivePad((curr) => (curr === sfx ? null : curr));
    }, 260);
  };

  const handleTogglePlay = useCallback(() => {
    if (isExporting) return;
    if (isPlaying) {
      setIsPlaying(false);
      audioRef.current?.stop();
      setEqBars(new Array<number>(24).fill(0.08));
      return;
    }

    if (!hasStartedRef.current || timeRef.current >= cutDuration - 0.1) {
      startFromTime(0);
    } else {
      startFromTime(timeRef.current);
    }
  }, [isExporting, isPlaying, cutDuration, startFromTime]);

  const handleRestart = useCallback(() => {
    if (isExporting) return;
    startFromTime(0);
  }, [isExporting, startFromTime]);

  const handleSeek = useCallback(
    (newTime: number) => {
      if (isExporting) return;
      const clamped = Math.max(0, Math.min(cutDuration, newTime));
      hasStartedRef.current = true;
      setHasStarted(true);
      timeRef.current = clamped;
      setDisplayTime(clamped);
      paintFrame(clamped);
      if (isPlaying) {
        audioRef.current?.seek(clamped);
      }
    },
    [cutDuration, isExporting, isPlaying, paintFrame]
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

  const handleExportPosterPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const t = hasStartedRef.current ? timeRef.current : INITIAL_POSTER_TIME;
    paintFrame(t);

    // Render crisp 4K / high-res still at current aspect
    const offscreen = document.createElement("canvas");
    const scale = aspect === "16:9" ? 2 : 2;
    offscreen.width = canvasDims.width * scale;
    offscreen.height = canvasDims.height * scale;
    const octx = offscreen.getContext("2d");
    if (octx) {
      renderTrailerFrame(
        octx,
        offscreen.width,
        offscreen.height,
        t,
        imagesRef.current,
        renderConfig
      );
      offscreen.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${brandName.toLowerCase()}-${cutId}-${aspect.replace(":", "x")}-poster-4k.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setExportStatus(`Exported ${offscreen.width}×${offscreen.height} 4K Poster PNG`);
      }, "image/png");
    }
  }, [aspect, brandName, canvasDims.height, canvasDims.width, cutId, paintFrame, renderConfig]);

  const handleExportVideo = useCallback(() => {
    if (isExporting) return;
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setExportStatus(
        "Direct .webm export is unsupported in this browser. Open in desktop Chrome or Edge."
      );
      return;
    }

    exportCancelledRef.current = false;
    setExportStatus("");
    setExportProgress(0);
    setIsExporting(true);

    hasStartedRef.current = true;
    setHasStarted(true);
    timeRef.current = 0;
    setDisplayTime(0);
    paintFrame(0);

    audioRef.current?.setMuted(isMuted);
    audioRef.current?.setSoundProfile(soundProfile);
    audioRef.current?.start(0, cutId);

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
            videoBitsPerSecond: 12_000_000,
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
      const aspectSlug =
        aspect === "9:16"
          ? "reels-9x16"
          : aspect === "1:1"
            ? "square-1x1"
            : "cinema-16x9";
      const cutSlug = cutId.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
      const fileSlug = `${brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${cutSlug}-${aspectSlug}.webm`;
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
  }, [isExporting, paintFrame, isMuted, soundProfile, aspect, cutId, brandName]);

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

  const progressPct = Math.round((displayTime / cutDuration) * 100);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#070709] text-white">
      {/* =================================================================== */}
      {/* TOP DIRECTOR STUDIO HEADER                                          */}
      {/* =================================================================== */}
      <section className="border-b border-white/10 bg-[#0A0A0D] pt-10 pb-7 sm:pt-14 sm:pb-9">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentColor }}
                  className="h-2 w-2"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
                  {cutMeta.badge} · WEBGL2 GLSL + PROCEDURAL AUDIO ·{" "}
                  {cutMeta.bpm} BPM · {formatTimecode(cutDuration, cutId)}
                </span>
              </div>

              <h1 className="mt-3 font-poster text-4xl leading-[0.9] tracking-[0.01em] text-white uppercase sm:text-6xl lg:text-7xl">
                {cutMeta.label}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
                {cutMeta.description}
              </p>
            </div>

            {/* Aspect Ratio Selector (16:9 / 9:16 / 1:1) */}
            <div
              id="kx-trailer-aspect-select"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "16:9", label: "16:9 CINEMA", Icon: Monitor },
                  { id: "9:16", label: "9:16 REELS", Icon: Smartphone },
                  { id: "1:1", label: "1:1 SQUARE", Icon: Square },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  suppressHydrationWarning
                  disabled={isExporting}
                  onClick={() => setAspect(id)}
                  className={cn(
                    "inline-flex min-h-[42px] cursor-pointer items-center gap-2 border px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-50",
                    aspect === id
                      ? "border-white bg-white text-black"
                      : "border-white/20 bg-black/40 text-white hover:border-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 6-Cut Selector Bar */}
          <div
            id="kx-trailer-cut-select"
            className="no-scrollbar mt-6 flex flex-nowrap items-center gap-2 overflow-x-auto border-t border-white/10 pt-5 sm:flex-wrap"
          >
            {CAMPAIGN_CUTS.map((cut) => {
              const active = cut.id === cutId;
              return (
                <button
                  key={cut.id}
                  type="button"
                  suppressHydrationWarning
                  disabled={isExporting}
                  data-cut-id={cut.id}
                  onClick={() => handleSelectCut(cut.id)}
                  style={
                    active
                      ? { backgroundColor: accentColor, borderColor: accentColor }
                      : undefined
                  }
                  className={cn(
                    "inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] transition-colors disabled:opacity-50",
                    active
                      ? "text-white"
                      : "border-white/15 bg-white/5 text-white/80 hover:border-white/50 hover:text-white"
                  )}
                >
                  <span>{cut.shortLabel}</span>
                  <span className="opacity-70">
                    {formatTimecode(cut.duration, cut.id)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* DIRECTOR'S CINEMA STAGE + CONTROL DECK                              */}
      {/* =================================================================== */}
      <section className="border-b border-white/10 bg-[#050507] py-8 sm:py-10">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
            {/* LEFT (8 COLS): WEBGL2 CINEMA STAGE & TRANSPORT */}
            <div className="xl:col-span-8">
              <div
                ref={stageRef}
                className="border border-white/15 bg-[#030304] text-white"
              >
                <div className="relative flex w-full items-center justify-center bg-[#030304]">
                  <div
                    className={cn(
                      "relative w-full overflow-hidden bg-[#030304]",
                      aspect === "16:9"
                        ? "aspect-video"
                        : aspect === "1:1"
                          ? "mx-auto my-4 max-w-[540px] border border-white/10 aspect-square"
                          : "mx-auto my-4 max-w-[360px] border border-white/10 aspect-[9/16]"
                    )}
                  >
                    <canvas
                      id="kx-trailer-canvas"
                      ref={canvasRef}
                      width={canvasDims.width}
                      height={canvasDims.height}
                      onClick={handleTogglePlay}
                      aria-label={`${brandName} interactive campaign studio canvas`}
                      className="block h-full w-full cursor-pointer object-contain"
                    />

                    {!hasStarted && !isPlaying && !isExporting ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-6 text-center backdrop-blur-[1px]">
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => startFromTime(0)}
                          className="group inline-flex min-h-[54px] cursor-pointer items-center gap-3 border border-white/80 bg-black/85 px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-all hover:bg-white hover:text-black sm:px-8"
                        >
                          <span
                            aria-hidden="true"
                            style={{ backgroundColor: accentColor }}
                            className="h-2 w-2 transition-transform group-hover:scale-125"
                          />
                          <Play className="h-4 w-4 fill-current" />
                          <span>
                            PLAY {cutMeta.shortLabel} ·{" "}
                            {formatTimecode(cutDuration, cutId)}
                          </span>
                        </button>
                        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
                          {assetsReady
                            ? `${canvasDims.width}×${canvasDims.height} (${aspect}) · WEBGL2 SHADER READY`
                            : "LOADING CAMPAIGN ASSETS..."}
                        </p>
                      </div>
                    ) : null}

                    {isExporting ? (
                      <div className="pointer-events-auto absolute inset-x-4 bottom-4 border border-white/20 bg-black/90 p-4 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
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
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-white/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white hover:bg-white hover:text-black"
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

                {/* Scrubber & Transport */}
                <div className="border-t border-white/10 bg-[#0A0A0D] px-4 py-4 sm:px-6">
                  <div className="relative mb-4">
                    <div className="relative h-2 w-full bg-white/15">
                      <div
                        style={{
                          width: `${progressPct}%`,
                          backgroundColor: accentColor,
                        }}
                        className="h-full"
                      />
                      {cutActs.slice(1).map((act) => (
                        <span
                          key={act.id}
                          aria-hidden="true"
                          style={{
                            left: `${(act.start / cutDuration) * 100}%`,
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
                      max={cutDuration}
                      step={0.05}
                      disabled={isExporting}
                      value={displayTime}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      className="absolute inset-0 h-5 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        suppressHydrationWarning
                        disabled={isExporting}
                        onClick={handleTogglePlay}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-white px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-white/85 disabled:opacity-50"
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
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center border border-white/20 px-3 py-2 text-white transition-colors hover:border-white disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>

                      <div className="ml-1 flex flex-col">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-white tabular-nums">
                          {formatTimecode(displayTime, cutId)} /{" "}
                          {formatTimecode(cutDuration, cutId)}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/60">
                          ACT {activeAct.index} · {activeAct.title}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* 24-Bar Audio EQ + Mute */}
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={handleToggleMute}
                        aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 border border-white/20 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:border-white"
                      >
                        {isMuted ? (
                          <VolumeX className="h-3.5 w-3.5 text-white/60" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        <span className="hidden h-4 items-end gap-[2px] sm:inline-flex">
                          {eqBars.map((val, i) => (
                            <span
                              key={i}
                              style={{
                                height: `${Math.max(2, Math.round((isMuted ? 0.12 : val) * 16))}px`,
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
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center border border-white/20 px-3 py-2 text-white transition-colors hover:border-white"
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
                        onClick={handleExportPosterPng}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-white/25 bg-white/5 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-white"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>4K POSTER PNG</span>
                      </button>

                      <button
                        id="kx-trailer-export-btn"
                        type="button"
                        suppressHydrationWarning
                        disabled={isExporting}
                        onClick={handleExportVideo}
                        style={{
                          backgroundColor: isExporting ? "#27272A" : accentColor,
                        }}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>
                          {isExporting
                            ? `RECORDING ${exportProgress}%`
                            : "EXPORT .WEBM"}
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

            {/* RIGHT (4 COLS): DIRECTOR FX PANEL + SOUND PROFILE + SFX AUDITION PADS */}
            <div className="space-y-4 xl:col-span-4">
              {/* Director FX Sliders & Overrides */}
              <div className="border border-white/15 bg-[#0C0C10] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-white" />
                    <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                      DIRECTOR FX &amp; OVERRIDES
                    </h2>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-white/50">
                    60FPS FILM GRADE
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <div>
                    <label className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                      BACKGROUND STYLE
                    </label>
                    <select
                      suppressHydrationWarning
                      value={backgroundStyle}
                      onChange={(e) =>
                        setBackgroundStyle(
                          e.target.value as TrailerBackgroundStyle
                        )
                      }
                      className="h-9 w-full border border-white/15 bg-black px-2.5 font-mono text-[11px] text-white"
                    >
                      {BACKGROUND_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                      THEME PREVIEW
                    </label>
                    <select
                      suppressHydrationWarning
                      value={previewTheme}
                      onChange={(e) =>
                        setPreviewTheme(
                          e.target.value as "live" | keyof typeof THEME_PRESETS
                        )
                      }
                      className="h-9 w-full border border-white/15 bg-black px-2.5 font-mono text-[11px] text-white"
                    >
                      {PREVIEW_THEME_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                      HEADLINE OVERRIDE
                    </label>
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={headlineOverride}
                      onChange={(e) => setHeadlineOverride(e.target.value)}
                      placeholder="Optional custom title"
                      className="h-9 w-full border border-white/15 bg-black px-2.5 font-mono text-[11px] text-white placeholder:text-white/35"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                      CTA OVERRIDE
                    </label>
                    <input
                      type="text"
                      suppressHydrationWarning
                      value={ctaOverride}
                      onChange={(e) => setCtaOverride(e.target.value)}
                      placeholder="e.g. SHOP KNITX CORE"
                      className="h-9 w-full border border-white/15 bg-black px-2.5 font-mono text-[11px] text-white placeholder:text-white/35"
                    />
                  </div>
                </div>

                {/* FX Sliders */}
                <div className="space-y-3 border-t border-white/10 pt-3">
                  <div>
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/70">
                      <span>FILM GRADE INTENSITY</span>
                      <span>{shaderIntensity.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      suppressHydrationWarning
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={shaderIntensity}
                      onChange={(e) =>
                        setShaderIntensity(Number(e.target.value))
                      }
                      className="mt-1 w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/70">
                      <span>CHROMATIC GLITCH</span>
                      <span>{chromaticAmount.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      suppressHydrationWarning
                      min={0}
                      max={1}
                      step={0.05}
                      value={chromaticAmount}
                      onChange={(e) =>
                        setChromaticAmount(Number(e.target.value))
                      }
                      className="mt-1 w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/70">
                      <span>35MM FILM GRAIN</span>
                      <span>{grainAmount.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      suppressHydrationWarning
                      min={0}
                      max={1}
                      step={0.05}
                      value={grainAmount}
                      onChange={(e) => setGrainAmount(Number(e.target.value))}
                      className="mt-1 w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/70">
                      <span>BEAT FLASH</span>
                      <span>{beatFlash.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      suppressHydrationWarning
                      min={0}
                      max={1}
                      step={0.05}
                      value={beatFlash}
                      onChange={(e) => setBeatFlash(Number(e.target.value))}
                      className="mt-1 w-full accent-white"
                    />
                  </div>
                </div>
              </div>

              {/* Sound Profile & SFX Audition Pads */}
              <div className="border border-white/15 bg-[#0C0C10] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-white" />
                    <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                      SONIC ENGINE &amp; SFX PADS
                    </h2>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-white/50">
                    WEB AUDIO
                  </span>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                    SOUND PROFILE
                  </label>
                  <select
                    suppressHydrationWarning
                    value={soundProfile}
                    onChange={(e) =>
                      handleSoundProfileChange(
                        e.target.value as TrailerSoundProfile
                      )
                    }
                    className="h-9 w-full border border-white/15 bg-black px-2.5 font-mono text-[11px] text-white"
                  >
                    {SOUND_PROFILE_OPTIONS.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                    AUDITION SFX PADS (TAP TO TRIGGER)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TRAILER_SFX_LIST.map((pad) => {
                      const firing = activePad === pad.id;
                      return (
                        <button
                          key={pad.id}
                          type="button"
                          suppressHydrationWarning
                          onClick={() => handleAuditionSfx(pad.id)}
                          style={
                            firing
                              ? {
                                  backgroundColor: accentColor,
                                  borderColor: accentColor,
                                }
                              : undefined
                          }
                          className={cn(
                            "min-h-[36px] cursor-pointer border px-2 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors",
                            firing
                              ? "text-white"
                              : "border-white/15 bg-black text-white/85 hover:border-white"
                          )}
                        >
                          {pad.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CHOREOGRAPHED ACTS STORYBOARD                                       */}
      {/* =================================================================== */}
      <section className="border-b border-white/10 bg-[#0A0A0D] py-10 sm:py-14">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2">
                <Film className="h-3.5 w-3.5 text-white" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  DIRECTOR&apos;S STORYBOARD
                </span>
              </div>
              <h2 className="mt-1.5 font-syne text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                {cutActs.length} CHOREOGRAPHED ACTS
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">
              CLICK ANY ACT TO JUMP &amp; PLAY IMMEDIATELY
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {cutActs.map((act) => {
              const isCurrent = hasStarted && activeAct.id === act.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  suppressHydrationWarning
                  disabled={isExporting}
                  onClick={() => startFromTime(act.start + 0.05)}
                  style={isCurrent ? { borderColor: accentColor } : undefined}
                  className={cn(
                    "group flex cursor-pointer flex-col justify-between border p-5 text-left transition-all disabled:opacity-50",
                    isCurrent
                      ? "bg-white text-black"
                      : "border-white/15 bg-black/50 text-white hover:border-white/60"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "font-mono text-[10px] font-semibold uppercase tracking-[0.18em]",
                          isCurrent ? "text-black/70" : "text-white/60"
                        )}
                      >
                        ACT {act.index} · {act.start.toFixed(1)}S –{" "}
                        {act.end.toFixed(1)}S
                      </span>
                      {isCurrent ? (
                        <span
                          style={{ backgroundColor: accentColor }}
                          className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white"
                        >
                          PLAYING
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-2.5 font-syne text-base font-extrabold uppercase tracking-tight">
                      {act.title}
                    </h3>
                  </div>
                  <p
                    className={cn(
                      "mt-2 font-mono text-[10px] leading-relaxed uppercase tracking-[0.14em]",
                      isCurrent ? "text-black/75" : "text-white/60"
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
      {/* COMPACT EXPANDABLE BRAND LOGO & ICON PRESS KIT                      */}
      {/* =================================================================== */}
      <section className="border-b border-white/10 bg-[#070709] py-8 sm:py-10">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <button
            type="button"
            suppressHydrationWarning
            aria-expanded={pressKitOpen}
            onClick={() => setPressKitOpen((o) => !o)}
            className="flex w-full cursor-pointer items-center justify-between border border-white/15 bg-[#0C0C10] px-5 py-4 text-left transition-colors hover:border-white/40"
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                OFFICIAL BRAND ASSETS
              </span>
              <h2 className="mt-1 font-syne text-lg font-extrabold uppercase">
                {brandName} LOGOS &amp; MONOGRAM PRESS KIT (.SVG / 2400PX .PNG)
              </h2>
            </div>
            {pressKitOpen ? (
              <ChevronUp className="h-5 w-5 text-white" />
            ) : (
              <ChevronDown className="h-5 w-5 text-white" />
            )}
          </button>

          {pressKitOpen ? (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  variant: "wordmark-light" as BrandPngVariant,
                  title: "WORDMARK · GALLERY WHITE",
                  filename: "knitx-logo-light-2400w.png",
                  svgHref: "/images/brand/knitx-logo-light.svg",
                  svgName: "knitx-logo-light.svg",
                  darkBg: false,
                  isIcon: false,
                },
                {
                  variant: "wordmark-dark" as BrandPngVariant,
                  title: "WORDMARK · OBSIDIAN DARK",
                  filename: "knitx-logo-dark-2400w.png",
                  svgHref: "/images/brand/knitx-logo-dark.svg",
                  svgName: "knitx-logo-dark.svg",
                  darkBg: true,
                  isIcon: false,
                },
                {
                  variant: "icon-dark" as BrandPngVariant,
                  title: "MONOGRAM ICON · OBSIDIAN (1:1)",
                  filename: "knitx-icon-dark-2048.png",
                  svgHref: "/images/brand/knitx-icon-dark.svg",
                  svgName: "knitx-icon-dark.svg",
                  darkBg: true,
                  isIcon: true,
                },
                {
                  variant: "icon-light" as BrandPngVariant,
                  title: "MONOGRAM ICON · WHITE (1:1)",
                  filename: "knitx-icon-light-2048.png",
                  svgHref: "/images/brand/knitx-icon-light.svg",
                  svgName: "knitx-icon-light.svg",
                  darkBg: false,
                  isIcon: true,
                },
              ].map((asset) => (
                <div
                  key={asset.variant}
                  className="flex flex-col justify-between border border-white/15 bg-[#0C0C10] p-4"
                >
                  <div>
                    <div
                      className={cn(
                        "flex h-28 items-center justify-center p-4",
                        asset.darkBg ? "bg-[#050506]" : "bg-white"
                      )}
                    >
                      <span
                        className={cn(
                          "font-syne text-2xl font-extrabold uppercase tracking-[0.2em]",
                          asset.darkBg ? "text-white" : "text-black"
                        )}
                      >
                        {asset.isIcon ? "KX" : brandName}
                      </span>
                    </div>
                    <h3 className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em]">
                      {asset.title}
                    </h3>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        void handleDownloadBrandPng(
                          asset.variant,
                          asset.filename
                        )
                      }
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-black"
                    >
                      {copiedKey === asset.variant ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Download className="h-3 w-3" />
                      )}
                      <span>PNG</span>
                    </button>
                    <a
                      href={asset.svgHref}
                      download={asset.svgName}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-white/25 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase text-white"
                    >
                      <Download className="h-3 w-3" />
                      <span>SVG</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* =================================================================== */}
      {/* BOTTOM ACTION STRIP                                                 */}
      {/* =================================================================== */}
      <section className="bg-[#0A0A0D] py-10 sm:py-14">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              {editionLabel} · {renderConfig.coreTitle}
            </p>
            <h2 className="mt-1.5 font-syne text-2xl font-extrabold uppercase tracking-tight">
              READY FOR KNITX CORE?
            </h2>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/core"
              style={{ backgroundColor: accentColor }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-85"
            >
              <span>SHOP {renderConfig.coreTitle}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/drops"
              className="inline-flex min-h-[46px] items-center justify-center border border-white/25 px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-white"
            >
              DROPS STATUS
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
