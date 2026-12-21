import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";
import {
  DEFAULT_CORE_PALETTE,
  THEME_PRESETS,
  type AmbientEffect,
  type CampaignCutId,
  type CoreColor,
  type ThemePalette,
  type ThemePresetId,
  type TrailerAspect,
} from "@/lib/storefront-config";
import {
  getSharedTrailerWebGLCompositor,
  type FilmGradeMode,
} from "@/lib/trailer-shaders";

export type { TrailerAspect, CampaignCutId };

export type TrailerBackgroundStyle =
  | "editorial_photo"
  | "monochrome_noir"
  | "gallery_minimal"
  | "theme_studio";

export type TrailerSoundProfile =
  | "auto"
  | "cinema_brass"
  | "dark_glitch"
  | "hyper_808"
  | "festive_perc"
  | "luxury_ambient";

export type TrailerSfxName =
  | "sub_boom"
  | "laser_slice"
  | "camera_shutter"
  | "tape_stop"
  | "glitch_zap"
  | "riser_whoosh"
  | "brass_stab"
  | "glass_chime"
  | "firework_pop"
  | "snare_clap"
  | "hihat_roll"
  | "radar_ping";

export const TRAILER_SFX_LIST: readonly { id: TrailerSfxName; label: string }[] = [
  { id: "sub_boom", label: "BWAAAM" },
  { id: "laser_slice", label: "LASER" },
  { id: "camera_shutter", label: "SHUTTER" },
  { id: "tape_stop", label: "TAPE STOP" },
  { id: "glitch_zap", label: "GLITCH" },
  { id: "glass_chime", label: "CHIME" },
  { id: "brass_stab", label: "BRASS" },
  { id: "riser_whoosh", label: "RISER" },
  { id: "firework_pop", label: "FIREWORK" },
  { id: "snare_clap", label: "CLAP" },
  { id: "hihat_roll", label: "HI-HAT" },
  { id: "radar_ping", label: "RADAR" },
] as const;

export interface TrailerAct {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  start: number;
  end: number;
  theme: "dark" | "light";
}

export interface CampaignCutMeta {
  id: CampaignCutId;
  label: string;
  shortLabel: string;
  badge: string;
  duration: number;
  bpm: number;
  description: string;
  acts: readonly TrailerAct[];
}

export interface TrailerRenderConfig {
  brandName: string;
  accentColor: string;
  editionLabel: string;
  dropTitle: string;
  dropSubtitle: string;
  coreTitle: string;
  coreLaunchOffsetDays?: number;
  cutId?: CampaignCutId;
  backgroundStyle?: TrailerBackgroundStyle;
  corePalette?: CoreColor[];
  themePalette?: ThemePalette;
  themePreset?: ThemePresetId;
  ambientEffect?: AmbientEffect;
  seasonalBadgeText?: string;
  allowDropsClearPhotosInTeasers?: boolean;
  customHeadlineOverride?: string;
  customCtaLabel?: string;
  shaderIntensity?: number;
  chromaticAmount?: number;
  grainAmount?: number;
  beatFlash?: number;
  soundProfile?: TrailerSoundProfile;
  gsmRangeLabel?: string;
}

export type TrailerImageKey = keyof typeof FLAGSHIP_MEDIA;
export type TrailerImageMap = Partial<Record<TrailerImageKey, HTMLImageElement>>;

export const CAMPAIGN_CUTS: readonly CampaignCutMeta[] = [
  {
    id: "knitx_manifesto",
    label: "KNITX // EVERYTHING (THE HOUSE FILM)",
    shortLabel: "KNITX // EVERYTHING",
    badge: "00 · HOUSE FILM",
    duration: 32.0,
    bpm: 132,
    description:
      "A24 / Fear of God editorial house film across Core heavyweight garments, garment-dyed mineral colorways, redacted Drops runway veil, and Atelier craft.",
    acts: [
      {
        id: "house-ignition",
        index: "01",
        title: "KNITX IGNITION",
        subtitle: "CUT TO ORDER · ZERO DEADSTOCK",
        start: 0.0,
        end: 4.5,
        theme: "dark",
      },
      {
        id: "house-core",
        index: "02",
        title: "KNITX CORE · ESSENTIAL WEIGHTS",
        subtitle: "HOODIES 460 · SWEATSHIRTS 440 · JOGGERS 400 · GARMENT-DYED",
        start: 4.5,
        end: 12.5,
        theme: "dark",
      },
      {
        id: "house-colors",
        index: "03",
        title: "MINERAL COLORWAYS",
        subtitle: "LIVE ADMIN PALETTE · HEAVY FRENCH TERRY MACRO",
        start: 12.5,
        end: 18.5,
        theme: "light",
      },
      {
        id: "house-drops",
        index: "04",
        title: "CLASSIFIED DROPS",
        subtitle: "SILHOUETTE VEIL · ACCOUNT-BASED ENTRY",
        start: 18.5,
        end: 23.5,
        theme: "dark",
      },
      {
        id: "house-climax",
        index: "05",
        title: "ATELIER & 132 BPM LOOKBOOK",
        subtitle: "COMMUNITY CREATORS · NUMBERED EDITIONS",
        start: 23.5,
        end: 28.0,
        theme: "dark",
      },
      {
        id: "house-finale",
        index: "06",
        title: "HOUSE MONOLITH",
        subtitle: "KNITX CORE LIVE · DROPS COMING SOON",
        start: 28.0,
        end: 32.0,
        theme: "light",
      },
    ],
  },
  {
    id: "core_launch",
    label: "CORE LAUNCH FILM",
    shortLabel: "CORE LAUNCH",
    badge: "01 · CORE",
    duration: 26.0,
    bpm: 122,
    description:
      "Lead Core editorial lookbook spotlighting 460 GSM Hoodies, 440 GSM Sweatshirts, and 400 GSM Joggers.",
    acts: [
      {
        id: "core-signal",
        index: "01",
        title: "HEAVYWEIGHT SILHOUETTES",
        subtitle: "HEAVYWEIGHT ESSENTIALS · SUBTLE SIGNATURE BRANDING",
        start: 0.0,
        end: 6.0,
        theme: "dark",
      },
      {
        id: "core-silhouettes",
        index: "02",
        title: "HOODIES · SWEATSHIRTS · JOGGERS",
        subtitle: "460 GSM / 440 GSM / 400 GSM ARCHITECTURAL BLOCKS",
        start: 6.0,
        end: 14.0,
        theme: "light",
      },
      {
        id: "core-palette",
        index: "03",
        title: "MINERAL PALETTE",
        subtitle: "GARMENT-DYED TONES · MONOCHROME SETS",
        start: 14.0,
        end: 20.5,
        theme: "light",
      },
      {
        id: "core-finale",
        index: "04",
        title: "KNITX CORE LIVE",
        subtitle: "CRAFTED IN INDIA · CUT TO ORDER",
        start: 20.5,
        end: 26.0,
        theme: "dark",
      },
    ],
  },
  {
    id: "drops_glimpse",
    label: "DROPS GLIMPSE (REDACTED)",
    shortLabel: "DROPS GLIMPSE",
    badge: "02 · CLASSIFIED",
    duration: 16.0,
    bpm: 108,
    description:
      "Shadow runway & redacted editorial teaser for upcoming limited-edition drops. Clear Drop photos remain hidden unless enabled in Admin.",
    acts: [
      {
        id: "drops-signal",
        index: "01",
        title: "CLASSIFIED EDITION",
        subtitle: "LIMITED-EDITION SILHOUETTES · ZERO RESTOCKS",
        start: 0.0,
        end: 5.5,
        theme: "dark",
      },
      {
        id: "drops-veil",
        index: "02",
        title: "SILHOUETTE VEIL",
        subtitle: "REDACTED PROFILE · ACCOUNT-GATED ACCESS",
        start: 5.5,
        end: 11.5,
        theme: "dark",
      },
      {
        id: "drops-gate",
        index: "03",
        title: "DROPS COMING SOON",
        subtitle: "REGISTER FOR FIRST ENTRY NOTICE",
        start: 11.5,
        end: 16.0,
        theme: "dark",
      },
    ],
  },
  {
    id: "core_8_colors",
    label: "CORE PALETTE (REELS)",
    shortLabel: "CORE PALETTE",
    badge: "03 · 128 BPM",
    duration: 14.0,
    bpm: 128,
    description:
      "128 BPM editorial lookbook cuts cycling across the live Admin garment-dyed Core palette and macro French terry textures.",
    acts: [
      {
        id: "colors-spectrum",
        index: "01",
        title: "MINERAL SPECTRUM",
        subtitle: "460 GSM FRENCH TERRY SWATCH ARCHIVE",
        start: 0.0,
        end: 4.0,
        theme: "dark",
      },
      {
        id: "colors-sweep",
        index: "02",
        title: "128 BPM LOOKBOOK CUTS",
        subtitle: "GARMENT-DYED · ENZYME WASHED",
        start: 4.0,
        end: 10.5,
        theme: "dark",
      },
      {
        id: "colors-lockup",
        index: "03",
        title: "PALETTE LOCKUP",
        subtitle: "GARMENT-DYED TONES · MONOCHROME SETS",
        start: 10.5,
        end: 14.0,
        theme: "light",
      },
    ],
  },
  {
    id: "festive_campaign",
    label: "FESTIVE & THEME DNA",
    shortLabel: "FESTIVE",
    badge: "04 · SEASONAL",
    duration: 16.0,
    bpm: 118,
    description:
      "Editorial photography framed inside the active Admin Theme DNA palette and subtle ambient particle layer.",
    acts: [
      {
        id: "festive-intro",
        index: "01",
        title: "SEASONAL EDITION",
        subtitle: "LIVE THEME DNA & EDITORIAL LOOKBOOK",
        start: 0.0,
        end: 5.5,
        theme: "dark",
      },
      {
        id: "festive-wardrobe",
        index: "02",
        title: "HEAVYWEIGHT GIFTING",
        subtitle: "460 GSM HOODIES · 440 GSM SWEATSHIRTS · SETS",
        start: 5.5,
        end: 11.5,
        theme: "light",
      },
      {
        id: "festive-finale",
        index: "03",
        title: "SEASONAL MONOLITH",
        subtitle: "CURATED CORE & SPECIAL RELEASES",
        start: 11.5,
        end: 16.0,
        theme: "light",
      },
    ],
  },
  {
    id: "coming_soon_loop",
    label: "COMING SOON GATE LOOP",
    shortLabel: "GATE LOOP",
    badge: "05 · LOOP",
    duration: 10.0,
    bpm: 92,
    description:
      "Slow luxury 10-second editorial Ken Burns loop for Coming Soon gates.",
    acts: [
      {
        id: "loop-cutting",
        index: "01",
        title: "ATELIER IN PRODUCTION",
        subtitle: "CUTTING HEAVYWEIGHT BLOCKS",
        start: 0.0,
        end: 5.0,
        theme: "dark",
      },
      {
        id: "loop-signal",
        index: "02",
        title: "JOIN FIRST ACCESS",
        subtitle: "SEAMLESS GATE FILM LOOP",
        start: 5.0,
        end: 10.0,
        theme: "dark",
      },
    ],
  },
] as const;

export const TRAILER_ACTS: readonly TrailerAct[] = CAMPAIGN_CUTS[0].acts;
export const TRAILER_DURATION = CAMPAIGN_CUTS[0].duration;

const FONT_POSTER = '"Anton", Impact, "Arial Black", sans-serif';
const FONT_SYNE = '"Syne", "Space Grotesk", sans-serif';
const FONT_SERIF = '"Instrument Serif", Georgia, serif';
const FONT_MONO = '"JetBrains Mono", monospace';

export function getTrailerCanvasDimensions(aspect: TrailerAspect): {
  width: number;
  height: number;
} {
  if (aspect === "9:16") return { width: 1080, height: 1920 };
  if (aspect === "1:1") return { width: 1080, height: 1080 };
  return { width: 1920, height: 1080 };
}

export function getCampaignCutMeta(
  cutId: CampaignCutId = "knitx_manifesto"
): CampaignCutMeta {
  return CAMPAIGN_CUTS.find((cut) => cut.id === cutId) ?? CAMPAIGN_CUTS[0];
}

export function getCutActs(
  cutId: CampaignCutId = "knitx_manifesto"
): readonly TrailerAct[] {
  return getCampaignCutMeta(cutId).acts;
}

export function getCutDuration(
  cutId: CampaignCutId = "knitx_manifesto"
): number {
  return getCampaignCutMeta(cutId).duration;
}

export function getActiveAct(
  t: number,
  cutId: CampaignCutId = "knitx_manifesto"
): TrailerAct {
  const cut = getCampaignCutMeta(cutId);
  const clamped = clamp(t, 0, cut.duration);
  for (let i = 0; i < cut.acts.length; i += 1) {
    const act = cut.acts[i];
    if (clamped >= act.start && clamped < act.end) {
      return act;
    }
  }
  return cut.acts[cut.acts.length - 1];
}

export function formatTimecode(
  t: number,
  cutId: CampaignCutId = "knitx_manifesto"
): string {
  const duration = getCutDuration(cutId);
  const clamped = Math.max(0, Math.min(duration, t));
  const wholeSec = Math.floor(clamped);
  const frames = Math.floor((clamped - wholeSec) * 24) % 24;
  const mins = Math.floor(wholeSec / 60);
  const secs = wholeSec % 60;
  return `00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export async function loadTrailerImages(): Promise<TrailerImageMap> {
  if (typeof window === "undefined") {
    return {};
  }
  const entries = Object.entries(FLAGSHIP_MEDIA) as [TrailerImageKey, string][];
  const map: TrailerImageMap = {};

  await Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          const finish = () => resolve();
          img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              map[key] = img;
            }
            finish();
          };
          img.onerror = finish;
          img.src = src;
        })
    )
  );

  return map;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutExpo(x: number): number {
  const c = clamp(x, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function isLightHex(hex: string): boolean {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length !== 6) return false;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return false;
  }
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

let cachedGrainCanvas: HTMLCanvasElement | null = null;

function getGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof document === "undefined") return null;
  if (!cachedGrainCanvas) {
    cachedGrainCanvas = document.createElement("canvas");
    cachedGrainCanvas.width = 128;
    cachedGrainCanvas.height = 128;
    const gctx = cachedGrainCanvas.getContext("2d");
    if (gctx) {
      const imgData = gctx.createImageData(128, 128);
      const data = imgData.data;
      let seed = 1337;
      for (let i = 0; i < data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const val = (seed & 255) > 128 ? 255 : 0;
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
        data[i + 3] = 24;
      }
      gctx.putImageData(imgData, 0, 0);
    }
  }
  return ctx.createPattern(cachedGrainCanvas, "repeat");
}

function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isLight: boolean,
  grainAmount: number
): void {
  if (grainAmount <= 0.01) return;
  const pattern = getGrainPattern(ctx);
  if (!pattern) return;
  const tick = Math.floor(t * 24);
  const ox = ((tick * 53) % 128) - 64;
  const oy = ((tick * 97) % 128) - 64;
  ctx.save();
  ctx.globalAlpha = (isLight ? 0.04 : 0.085) * clamp(grainAmount, 0, 1.5);
  ctx.translate(ox, oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(-ox, -oy, w + 128, h + 128);
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1,
  panX = 0,
  panY = 0,
  brightness = 1,
  grayscale = 0
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) {
    const grad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    grad.addColorStop(0, "#141416");
    grad.addColorStop(1, "#070709");
    ctx.fillStyle = grad;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const targetRatio = dw / dh;
  const imgRatio = iw / ih;

  let drawW = dw;
  let drawH = dh;
  if (imgRatio > targetRatio) {
    drawH = dh * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = dw * zoom;
    drawH = drawW / imgRatio;
  }

  const x = dx + (dw - drawW) / 2 + panX * (drawW - dw) * 0.5;
  const y = dy + (dh - drawH) / 2 + panY * (drawH - dh) * 0.5;

  if (brightness !== 1 || grayscale > 0) {
    ctx.filter = `brightness(${brightness}) grayscale(${grayscale})`;
  }
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

function drawMaskedEditorialHeadline(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  baseY: number,
  fontSize: number,
  fontString: string,
  color: string,
  reveal: number,
  align: CanvasTextAlign = "left"
): void {
  ctx.save();
  ctx.font = fontString;
  ctx.textAlign = align;
  ctx.textBaseline = "bottom";
  ctx.fillStyle = color;

  for (let i = 0; i < lines.length; i += 1) {
    const lineY = baseY - (lines.length - 1 - i) * fontSize * 0.96;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, lineY - fontSize * 1.05, 4000, fontSize * 1.2);
    ctx.clip();
    ctx.fillText(lines[i], x, lineY + (1 - reveal) * fontSize * 1.15);
    ctx.restore();
  }
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < words.length; i += 1) {
    const next = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(next).width <= maxWidth || !current) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  if (current) lines.push(current);
  return lines;
}

function resolveActiveColors(cfg: TrailerRenderConfig): CoreColor[] {
  const source =
    Array.isArray(cfg.corePalette) && cfg.corePalette.length > 0
      ? cfg.corePalette
      : DEFAULT_CORE_PALETTE;
  const active = source.filter((c) => c.active !== false);
  const list = active.length > 0 ? active : source;
  return [...list].sort((a, b) => a.order - b.order);
}

function resolveTheme(cfg: TrailerRenderConfig): ThemePalette {
  if (cfg.themePalette) {
    return cfg.themePalette;
  }
  if (
    cfg.themePreset === "christmas" ||
    cfg.themePreset === "new_year" ||
    cfg.themePreset === "holi" ||
    cfg.themePreset === "diwali" ||
    cfg.themePreset === "monsoon_noir" ||
    cfg.themePreset === "desert_travertine" ||
    cfg.themePreset === "cyber_obsidian" ||
    cfg.themePreset === "signature"
  ) {
    return THEME_PRESETS[cfg.themePreset].palette;
  }
  return { ...THEME_PRESETS.signature.palette };
}

function resolveEditorialColors(
  cfg: TrailerRenderConfig,
  theme: ThemePalette
): {
  style: TrailerBackgroundStyle;
  isMono: boolean;
  darkBg: string;
  lightBg: string;
  lightInk: string;
  hairline: string;
  subtleAccent: string;
} {
  const style: TrailerBackgroundStyle = cfg.backgroundStyle ?? "editorial_photo";
  const isMono = style === "monochrome_noir";
  if (style === "theme_studio") {
    const light = isLightHex(theme.bg);
    return {
      style,
      isMono: false,
      darkBg: light ? "#09090B" : theme.bg,
      lightBg: light ? theme.bg : "#F5F4F0",
      lightInk: light ? theme.ink : "#0A0A0A",
      hairline: theme.accent || "#D4D4D8",
      subtleAccent: theme.accent || "#D4D4D8",
    };
  }
  if (style === "gallery_minimal") {
    return {
      style,
      isMono: false,
      darkBg: "#111113",
      lightBg: "#FFFFFF",
      lightInk: "#0A0A0A",
      hairline: "#D4D4D8",
      subtleAccent: "#111113",
    };
  }
  return {
    style,
    isMono,
    darkBg: "#050506",
    lightBg: "#F5F4F0",
    lightInk: "#0A0A0A",
    hairline: "#E7E5E0",
    subtleAccent: "#E7E5E0",
  };
}

function drawScrimGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topAlpha = 0.32,
  midAlpha = 0.14,
  bottomAlpha = 0.78
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, `rgba(5,5,6,${topAlpha})`);
  grad.addColorStop(0.45, `rgba(5,5,6,${midAlpha})`);
  grad.addColorStop(1, `rgba(5,5,6,${bottomAlpha})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawAmbientParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  effect: AmbientEffect,
  accent: string,
  u: number
): void {
  if (effect === "none") return;
  const count = effect === "holi_powder" ? 28 : 40;
  const holiColors = [accent, "#EC4899", "#F59E0B", "#10B981", "#3B82F6"];

  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const seedA = ((i * 73 + 19) % 97) / 97;
    const seedB = ((i * 41 + 7) % 89) / 89;
    const speed = 0.1 + seedB * 0.15;
    const x =
      ((seedA * w + Math.sin(t * (0.7 + seedB) + i) * 28 * u) % w + w) % w;
    const y = ((seedB * h + t * h * speed) % h + h) % h;

    if (effect === "snow") {
      ctx.globalAlpha = 0.35 + seedB * 0.4;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x, y, (2 + seedA * 3.5) * u, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect === "rain") {
      ctx.globalAlpha = 0.28 + seedB * 0.32;
      ctx.strokeStyle = "#D4D4D8";
      ctx.lineWidth = Math.max(1, 1.2 * u);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 10 * u, y + 36 * u);
      ctx.stroke();
    } else if (effect === "embers") {
      const riseY = ((seedB * h - t * h * speed) % h + h) % h;
      ctx.globalAlpha = 0.42 + 0.35 * Math.sin(t * 4 + i);
      ctx.fillStyle = i % 2 === 0 ? accent : "#FBBF24";
      ctx.beginPath();
      ctx.arc(x, riseY, (2 + seedA * 3) * u, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect === "confetti") {
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = holiColors[i % holiColors.length];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 2.5 + i);
      ctx.fillRect(-5 * u, -2 * u, 10 * u, 4 * u);
      ctx.restore();
    } else if (effect === "sparkles") {
      const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(t * 3.2 + i * 1.7));
      const size = (3 + seedA * 5) * u * twinkle;
      ctx.globalAlpha = twinkle * 0.8;
      ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : accent;
      ctx.fillRect(x - size / 2, y - 0.8 * u, size, 1.6 * u);
      ctx.fillRect(x - 0.8 * u, y - size / 2, 1.6 * u, size);
    } else {
      ctx.globalAlpha = 0.2 + seedB * 0.22;
      ctx.fillStyle = holiColors[i % holiColors.length];
      ctx.beginPath();
      ctx.arc(x, y, (6 + seedA * 14) * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSwatchBar(
  ctx: CanvasRenderingContext2D,
  colors: CoreColor[],
  x: number,
  y: number,
  totalW: number,
  swatchH: number,
  progress: number,
  u: number,
  showLabels: boolean,
  labelInk: string,
  borderColor: string
): void {
  if (colors.length === 0) return;
  const gap = 10 * u;
  const count = colors.length;
  const swatchW = (totalW - gap * (count - 1)) / count;

  for (let i = 0; i < count; i += 1) {
    const color = colors[i];
    const swProgress = easeOutExpo(
      clamp((progress - i * 0.06) / 0.52, 0, 1)
    );
    const sx = x + i * (swatchW + gap);
    ctx.fillStyle = color.hex;
    ctx.fillRect(sx, y, swatchW * swProgress, swatchH);
    ctx.strokeStyle = color.borderHex || borderColor;
    ctx.lineWidth = Math.max(1, u);
    ctx.strokeRect(sx, y, swatchW * swProgress, swatchH);

    if (showLabels && swProgress > 0.75) {
      ctx.save();
      ctx.globalAlpha = smoothstep(0.75, 1, swProgress);
      ctx.fillStyle = labelInk;
      ctx.font = `600 ${Math.round(11 * u)}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText(
        color.name.toUpperCase().slice(0, 12),
        sx,
        y + swatchH + 18 * u
      );
      ctx.restore();
    }
  }
}

function drawRedactedEditorialStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  u: number
): void {
  const allowClear = cfg.allowDropsClearPhotosInTeasers === true;
  ctx.fillStyle = "#050506";
  ctx.fillRect(0, 0, w, h);

  const img = allowClear
    ? images.dropBomberStudio ?? images.dropsShadowRunway ?? images.mysterySilhouette
    : images.dropsShadowRunway ?? images.mysterySilhouette;

  drawCoverImage(
    ctx,
    img,
    0,
    0,
    w,
    h,
    lerp(1.02, 1.12, clamp(t / 16, 0, 1)),
    0,
    -0.02,
    allowClear ? 0.92 : 0.78,
    allowClear ? 0 : 0.85
  );

  drawScrimGradient(ctx, w, h, 0.44, 0.24, 0.84);

  if (!allowClear) {
    // Editorial matte redaction bars with razor silver hairline rules
    const barCount = 3;
    const barW = w * 0.44;
    const barH = 26 * u;
    ctx.save();
    for (let i = 0; i < barCount; i += 1) {
      const y = h * (0.28 + i * 0.085);
      const x = (w - barW) / 2 + Math.sin(t * 0.9 + i) * 14 * u;
      ctx.fillStyle = "rgba(5,5,6,0.92)";
      ctx.fillRect(x, y, barW, barH);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, barW, barH);
    }
    ctx.restore();
  }
}

function renderHouseManifestoCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  colors: CoreColor[],
  theme: ThemePalette,
  u: number
): void {
  const isPortrait = h > w;
  const isSquare = w === h;
  const ed = resolveEditorialColors(cfg, theme);
  const brand = (cfg.brandName || "KNITX").toUpperCase();
  const padX = isPortrait ? 52 * u : isSquare ? 64 * u : 88 * u;

  // Act 1 (0 - 4.5s): KNITX IGNITION — Matte Obsidian + Slow Push + Masked Type
  if (t < 4.5) {
    ctx.fillStyle = ed.darkBg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.48 + 0.12 * smoothstep(0, 4.5, t);
    drawCoverImage(
      ctx,
      images.coreHoodieObsidian ?? images.coreHoodieSlate,
      0,
      0,
      w,
      h,
      lerp(1.04, 1.13, t / 4.5),
      0,
      -0.04,
      0.86,
      ed.isMono ? 1 : 0.25
    );
    ctx.restore();
    drawScrimGradient(ctx, w, h, 0.5, 0.35, 0.82);

    // Architectural bone/silver horizon rule
    const ruleProgress = easeOutExpo(clamp(t / 1.1, 0, 1));
    ctx.fillStyle = "rgba(231,229,224,0.65)";
    ctx.fillRect((w - w * 0.68 * ruleProgress) / 2, h * 0.54, w * 0.68 * ruleProgress, 1.5);

    const hits = [
      { text: brand, start: 0.2, end: 1.65, font: FONT_SYNE },
      { text: "CUT TO ORDER", start: 1.65, end: 3.0, font: FONT_POSTER },
      { text: "ZERO DEADSTOCK", start: 3.0, end: 4.5, font: FONT_POSTER },
    ];
    for (let i = 0; i < hits.length; i += 1) {
      const m = hits[i];
      if (t >= m.start && t < m.end) {
        const local = (t - m.start) / (m.end - m.start);
        const rev = easeOutExpo(clamp(local * 3.2, 0, 1));
        const size = Math.round((isPortrait ? 92 : isSquare ? 108 : 136) * u);
        drawMaskedEditorialHeadline(
          ctx,
          [m.text],
          w / 2,
          h * 0.51,
          size,
          `800 ${size}px ${m.font}`,
          "#FFFFFF",
          rev,
          "center"
        );
      }
    }

    ctx.fillStyle = "rgba(231,229,224,0.82)";
    ctx.font = `500 ${Math.round(16 * u)}px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(
      `${brand} // EVERYTHING · THE HOUSE FILM`,
      w / 2,
      h * 0.6
    );

    if (t > 4.4) {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  // Act 2 (4.5 - 12.5s): KNITX CORE — 3-Pillar Editorial Lookbook & Split-Screen
  if (t < 12.5) {
    const local = t - 4.5;
    ctx.fillStyle = ed.darkBg;
    ctx.fillRect(0, 0, w, h);

    const panels: { key: TrailerImageKey; spec: string; title: string; dir: number }[] = [
      {
        key: "coreHoodieObsidian",
        spec: "460 GSM · BOXY",
        title: "HOODIES",
        dir: -1,
      },
      {
        key: "coreSweatshirtSand",
        spec: "440 GSM · TERRY",
        title: "SWEATSHIRTS",
        dir: 1,
      },
      {
        key: "coreJoggerSet",
        spec: "400 GSM · FLEECE",
        title: "JOGGERS",
        dir: -1,
      },
    ];

    if (local < 4.5) {
      // 3-panel easeOutExpo triptych
      const topM = isPortrait ? 120 * u : 88 * u;
      const botM = isPortrait ? 150 * u : 120 * u;
      const areaH = h - topM - botM;
      const gap = 4 * u;

      for (let i = 0; i < panels.length; i += 1) {
        const panel = panels[i];
        const slide = easeOutExpo(clamp((local - i * 0.16) / 0.85, 0, 1));
        const px = isPortrait ? 0 : (w / 3) * i;
        const py = isPortrait ? topM + (areaH / 3) * i : topM;
        const pw = isPortrait ? w : w / 3 - gap;
        const ph = isPortrait ? areaH / 3 - gap : areaH;
        const ox = isPortrait ? (1 - slide) * w * 0.3 * panel.dir : 0;
        const oy = isPortrait ? 0 : (1 - slide) * h * 0.3 * panel.dir;

        drawCoverImage(
          ctx,
          images[panel.key] ?? images.coreHoodieSlate,
          px + ox,
          py + oy,
          pw,
          ph,
          lerp(1.03, 1.12, local / 4.5),
          0,
          0,
          0.95,
          ed.isMono ? 1 : 0
        );

        drawScrimGradient(ctx, pw, 92 * u, 0, 0.2, 0.88);
        ctx.fillStyle = "rgba(5,5,6,0.78)";
        ctx.fillRect(px + ox, py + oy + ph - 76 * u, pw, 76 * u);

        ctx.fillStyle = "#E7E5E0";
        ctx.font = `600 ${Math.round(13 * u)}px ${FONT_MONO}`;
        ctx.textAlign = "left";
        ctx.fillText(panel.spec, px + ox + 20 * u, py + oy + ph - 46 * u);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${Math.round(22 * u)}px ${FONT_SYNE}`;
        ctx.fillText(panel.title, px + ox + 20 * u, py + oy + ph - 18 * u);
      }

      ctx.fillStyle = "#E7E5E0";
      ctx.font = `600 ${Math.round(17 * u)}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText(
        `KNITX CORE · ${(cfg.gsmRangeLabel || "240–460 GSM").toUpperCase()} ARCHITECTURAL ESSENTIALS`,
        padX,
        h - 82 * u
      );
    } else {
      // 4.5 - 8.0s inside Act 2: Monochrome Sets 2-panel split
      const subLocal = local - 4.5;
      const slide = easeOutExpo(clamp(subLocal / 0.8, 0, 1));
      const splitW = isPortrait ? w : w * 0.56;
      const splitH = isPortrait ? h * 0.52 : h;
      drawCoverImage(
        ctx,
        images.coreNavyRustDuo ?? images.coreCampaignDuo,
        isPortrait ? 0 : w - splitW,
        0,
        splitW,
        splitH,
        lerp(1.02, 1.1, subLocal / 3.5),
        0,
        0,
        0.95,
        ed.isMono ? 1 : 0
      );

      if (!isPortrait) {
        ctx.fillStyle = ed.darkBg;
        ctx.fillRect(0, 0, w - splitW, h);
      } else {
        ctx.fillStyle = ed.darkBg;
        ctx.fillRect(0, splitH, w, h - splitH);
      }

      const tx = padX;
      const ty = isPortrait ? h * 0.67 : h * 0.44;
      ctx.fillStyle = "#A1A1AA";
      ctx.font = `600 ${Math.round(16 * u)}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText("MONOCHROME PAIRING", tx, ty - 68 * u);

      const size = Math.round((isPortrait ? 60 : 78) * u);
      drawMaskedEditorialHeadline(
        ctx,
        ["COMPLETE", "THE SET"],
        tx,
        ty + 66 * u,
        size,
        `800 ${size}px ${FONT_SYNE}`,
        "#FFFFFF",
        slide,
        "left"
      );

      ctx.fillStyle = "#E7E5E0";
      ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
      ctx.fillText(
        `${colors.length} MINERAL TONES · MONOCHROME SETS`,
        tx,
        ty + 114 * u
      );
    }
    return;
  }

  // Act 3 (12.5 - 18.5s): MINERAL COLORWAYS — Core Macro + Swatches
  if (t < 18.5) {
    const local = t - 12.5;
    const p = local / 6.0;
    ctx.fillStyle = ed.lightBg;
    ctx.fillRect(0, 0, w, h);

    const frameTop = isPortrait ? 116 * u : 88 * u;
    const frameH = isPortrait ? h * 0.44 : h * 0.5;
    const rev = easeOutExpo(clamp(local / 0.75, 0, 1));

    drawCoverImage(
      ctx,
      images.core8ColorMacro ?? images.coreColorwaysStack,
      padX,
      frameTop,
      w - padX * 2,
      frameH,
      lerp(1.01, 1.09, p),
      lerp(-0.08, 0.08, p),
      0,
      0.98,
      ed.isMono ? 1 : local < 0.85 ? 1 : 0 // monochrome-to-mineral-color snap!
    );

    const swatchY = frameTop + frameH + 34 * u;
    drawSwatchBar(
      ctx,
      colors,
      padX,
      swatchY,
      w - padX * 2,
      40 * u,
      clamp(local / 1.4, 0, 1),
      u,
      !isPortrait || colors.length <= 6,
      ed.lightInk,
      "rgba(0,0,0,0.18)"
    );

    const titleY = swatchY + (isPortrait ? 92 * u : 112 * u);
    const titleSize = Math.round((isPortrait ? 54 : 74) * u);
    drawMaskedEditorialHeadline(
      ctx,
      [`${colors.length} MINERAL COLORWAYS`],
      padX,
      titleY,
      titleSize,
      `800 ${titleSize}px ${FONT_SYNE}`,
      ed.lightInk,
      rev,
      "left"
    );

    ctx.fillStyle = "#52525B";
    ctx.font = `500 ${Math.round(17 * u)}px ${FONT_MONO}`;
    ctx.textAlign = "left";
    ctx.fillText(
      "WASHED OBSIDIAN TO CRIMSON RUST · LIVE ADMIN PALETTE",
      padX,
      titleY + 36 * u
    );
    return;
  }

  // Act 4 (18.5 - 23.5s): CLASSIFIED DROPS (REDACTED BY DEFAULT)
  if (t < 23.5) {
    const local = t - 18.5;
    drawRedactedEditorialStage(ctx, w, h, local, images, cfg, u);

    const rev = easeOutExpo(clamp(local / 0.85, 0, 1));
    ctx.textAlign = "center";
    ctx.fillStyle = "#D4D4D8";
    ctx.font = `600 ${Math.round(17 * u)}px ${FONT_MONO}`;
    ctx.fillText(
      `${cfg.editionLabel} · CLASSIFIED ARCHIVE`,
      w / 2,
      h * 0.66
    );

    const size = Math.round((isPortrait ? 72 : 108) * u);
    drawMaskedEditorialHeadline(
      ctx,
      [
        cfg.allowDropsClearPhotosInTeasers
          ? cfg.dropTitle.toUpperCase()
          : "DROPS · SILHOUETTE VEIL",
      ],
      w / 2,
      h * 0.78,
      size,
      `400 ${size}px ${FONT_POSTER}`,
      "#FFFFFF",
      rev,
      "center"
    );

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `500 ${Math.round(16 * u)}px ${FONT_MONO}`;
    ctx.fillText(
      "ACCOUNT-BASED ACCESS · LIMITED RUNS",
      w / 2,
      h * 0.84
    );
    return;
  }

  // Act 5 (23.5 - 28.0s): ATELIER & 132 BPM LOOKBOOK JUMP-CUTS
  if (t < 28.0) {
    const local = t - 23.5;
    // Blackout tension hold on final 0.35s
    if (local > 4.15) {
      ctx.fillStyle = "#040405";
      ctx.fillRect(0, 0, w, h);
      return;
    }

    const stepLen = 0.65;
    const step = Math.floor(local / stepLen);
    const stepLocal = (local % stepLen) / stepLen;
    const montageKeys: TrailerImageKey[] = [
      "atelierSunlit",
      "coreHoodieObsidian",
      "coreSweatshirtSand",
      "coreJoggerSet",
      "coreNavyRustDuo",
      "core8ColorMacro",
      "heroCampaign",
    ];
    const words = [
      "ATELIER CRAFT",
      "460 GSM TERRY",
      "440 GSM CREW",
      "400 GSM FLEECE",
      `${colors.length} MINERAL TONES`,
      "COMMUNITY VOTED",
      "CUT TO ORDER",
    ];

    const key = montageKeys[step % montageKeys.length];
    drawCoverImage(
      ctx,
      images[key] ?? images.heroCampaign,
      0,
      0,
      w,
      h,
      lerp(1.12, 1.03, stepLocal),
      step % 2 === 0 ? 0.08 : -0.08,
      0,
      0.86,
      ed.isMono ? 1 : 0
    );
    drawScrimGradient(ctx, w, h, 0.38, 0.32, 0.72);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `400 ${Math.round((isPortrait ? 88 : 138) * u)}px ${FONT_POSTER}`;
    ctx.fillText(words[step % words.length], w / 2, h / 2);

    // 2-frame white flash on cut boundary
    if (stepLocal < 0.08) {
      ctx.fillStyle = `rgba(255,255,255,${(1 - stepLocal / 0.08) * 0.45})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  // Act 6 (28.0 - 32.0s): HOUSE MONOLITH FINALE (Pure Gallery White)
  const local = t - 28.0;
  const rev = easeOutExpo(clamp(local / 0.85, 0, 1));
  ctx.fillStyle = ed.lightBg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = rev;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = ed.lightInk;
  ctx.font = `800 ${Math.round((isPortrait ? 136 : isSquare ? 156 : 196) * u)}px ${FONT_SYNE}`;
  ctx.fillText(brand, w / 2, h / 2 - 22 * u);

  const ruleW = (isPortrait ? 460 : 580) * u * rev;
  ctx.fillStyle = "rgba(10,10,10,0.16)";
  ctx.fillRect(w / 2 - ruleW / 2, h / 2 + 64 * u, ruleW, 1.5);

  ctx.fillStyle = ed.lightInk;
  ctx.font = `600 ${Math.round(20 * u)}px ${FONT_MONO}`;
  ctx.fillText(
    (cfg.customHeadlineOverride || `${brand} // EVERYTHING`).toUpperCase(),
    w / 2,
    h / 2 + 104 * u
  );

  ctx.fillStyle = "#52525B";
  ctx.font = `500 ${Math.round(16 * u)}px ${FONT_MONO}`;
  ctx.fillText(
    (cfg.customCtaLabel || "SHOP KNITX CORE · REGISTER FOR DROPS").toUpperCase(),
    w / 2,
    h / 2 + 144 * u
  );
  ctx.restore();
}

function renderCoreLaunchCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  colors: CoreColor[],
  theme: ThemePalette,
  u: number
): void {
  const isPortrait = h > w;
  const isSquare = w === h;
  const ed = resolveEditorialColors(cfg, theme);
  const brand = (cfg.brandName || "KNITX").toUpperCase();
  const coreTitle = (cfg.coreTitle || "KNITX CORE").toUpperCase();
  const headline = (cfg.customHeadlineOverride || coreTitle).toUpperCase();
  const padX = isPortrait ? 52 * u : isSquare ? 64 * u : 84 * u;

  if (t < 6.0) {
    ctx.fillStyle = ed.darkBg;
    ctx.fillRect(0, 0, w, h);
    drawCoverImage(
      ctx,
      images.coreHoodieObsidian ?? images.coreHoodieSlate,
      0,
      0,
      w,
      h,
      lerp(1.03, 1.12, t / 6.0),
      0,
      0,
      0.86,
      ed.isMono ? 1 : 0.2
    );
    drawScrimGradient(ctx, w, h, 0.45, 0.3, 0.8);

    const manifesto = [
      { text: "460 GSM HOODIES", start: 0.3, end: 1.9 },
      { text: "440 GSM SWEATSHIRTS", start: 1.9, end: 3.5 },
      { text: "400 GSM JOGGERS", start: 3.5, end: 4.9 },
      { text: headline, start: 4.9, end: 6.0 },
    ];
    for (let i = 0; i < manifesto.length; i += 1) {
      const m = manifesto[i];
      if (t >= m.start && t < m.end) {
        const local = (t - m.start) / (m.end - m.start);
        const rev = easeOutExpo(clamp(local * 3.2, 0, 1));
        const size = Math.round((isPortrait ? 78 : isSquare ? 88 : 114) * u);
        drawMaskedEditorialHeadline(
          ctx,
          [m.text],
          w / 2,
          h * 0.52,
          size,
          `700 ${size}px ${i === 3 ? FONT_SYNE : FONT_POSTER}`,
          "#FFFFFF",
          rev,
          "center"
        );
      }
    }

    ctx.fillStyle = "rgba(231,229,224,0.82)";
    ctx.font = `600 ${Math.round(16 * u)}px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(
      `${brand} CORE · ${colors.length} MINERAL COLORWAYS`,
      w / 2,
      h * 0.62
    );
    return;
  }

  if (t < 14.0) {
    const local = t - 6.0;
    const p = local / 8.0;
    ctx.fillStyle = ed.lightBg;
    ctx.fillRect(0, 0, w, h);

    const panels: { key: TrailerImageKey; spec: string; title: string }[] = [
      { key: "coreHoodieObsidian", spec: "460 GSM · BOXY", title: "HOODIES" },
      { key: "coreSweatshirtSand", spec: "440 GSM · TERRY", title: "SWEATSHIRTS" },
      { key: "coreJoggerSet", spec: "400 GSM · FLEECE", title: "JOGGERS" },
    ];

    const topY = isPortrait ? 135 * u : 100 * u;
    const bottomReserve = isPortrait ? 185 * u : 155 * u;
    const availH = h - topY - bottomReserve;
    const gap = 16 * u;

    for (let i = 0; i < panels.length; i += 1) {
      const slide = easeOutExpo(clamp((local - i * 0.2) / 0.9, 0, 1));
      const px = isPortrait
        ? padX
        : padX + i * ((w - padX * 2 - gap * 2) / 3 + gap);
      const py = isPortrait
        ? topY + i * ((availH - gap * 2) / 3 + gap)
        : topY + (1 - slide) * 40 * u;
      const pw = isPortrait ? w - padX * 2 : (w - padX * 2 - gap * 2) / 3;
      const ph = isPortrait ? (availH - gap * 2) / 3 : availH;

      drawCoverImage(
        ctx,
        images[panels[i].key] ?? images.coreHoodieSlate,
        px,
        py,
        pw,
        ph,
        lerp(1.02, 1.1, p),
        0,
        0,
        0.96,
        ed.isMono ? 1 : 0
      );
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.strokeRect(px, py, pw, ph);

      const bandH = 68 * u;
      ctx.fillStyle = "rgba(10,10,12,0.84)";
      ctx.fillRect(px, py + ph - bandH, pw, bandH);

      ctx.fillStyle = "#D4D4D8";
      ctx.font = `600 ${Math.round(13 * u)}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText(panels[i].spec, px + 18 * u, py + ph - 40 * u);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${Math.round(24 * u)}px ${FONT_SYNE}`;
      ctx.fillText(panels[i].title, px + 18 * u, py + ph - 14 * u);
    }

    ctx.fillStyle = ed.lightInk;
    ctx.font = `700 ${Math.round(21 * u)}px ${FONT_MONO}`;
    ctx.textAlign = "left";
    ctx.fillText(
      `SUBTLE SIGNATURE ${brand} BRANDING · COMPLETE-THE-SET BUNDLES`,
      padX,
      h - 92 * u
    );
    return;
  }

  if (t < 20.5) {
    const local = t - 14.0;
    const p = local / 6.5;
    ctx.fillStyle = ed.lightBg;
    ctx.fillRect(0, 0, w, h);

    const heroH = isPortrait ? h * 0.44 : h * 0.48;
    drawCoverImage(
      ctx,
      images.core8ColorMacro ?? images.coreColorwaysStack,
      padX,
      isPortrait ? 120 * u : 92 * u,
      w - padX * 2,
      heroH,
      lerp(1.0, 1.09, p),
      0,
      0,
      0.98,
      ed.isMono ? 1 : 0
    );

    const swatchY = (isPortrait ? 120 * u : 92 * u) + heroH + 34 * u;
    drawSwatchBar(
      ctx,
      colors,
      padX,
      swatchY,
      w - padX * 2,
      40 * u,
      clamp(local / 1.5, 0, 1),
      u,
      !isPortrait || colors.length <= 6,
      ed.lightInk,
      "rgba(0,0,0,0.16)"
    );

    const titleY = swatchY + (isPortrait ? 92 * u : 110 * u);
    ctx.fillStyle = ed.lightInk;
    ctx.font = `800 ${Math.round((isPortrait ? 56 : 74) * u)}px ${FONT_SYNE}`;
    ctx.textAlign = "left";
    ctx.fillText(`${colors.length} MINERAL COLORWAYS`, padX, titleY);

    ctx.fillStyle = "#52525B";
    ctx.font = `500 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(`${colors.length} MINERAL TONES · MONOCHROME SETS`, padX, titleY + 38 * u);
    return;
  }

  // Finale (20.5 - 26.0s)
  ctx.fillStyle = ed.darkBg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.25;
  drawCoverImage(
    ctx,
    images.coreNavyRustDuo ?? images.coreCampaignDuo,
    0,
    0,
    w,
    h,
    1.06,
    0,
    0,
    0.85,
    ed.isMono ? 1 : 0
  );
  ctx.restore();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 ${Math.round((isPortrait ? 128 : isSquare ? 148 : 186) * u)}px ${FONT_SYNE}`;
  ctx.fillText(brand, w / 2, h / 2 - 14 * u);
  ctx.fillStyle = "#E7E5E0";
  ctx.font = `600 ${Math.round(22 * u)}px ${FONT_MONO}`;
  ctx.fillText(headline, w / 2, h / 2 + 102 * u);
}

function renderDropsGlimpseCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  u: number
): void {
  const isPortrait = h > w;
  drawRedactedEditorialStage(ctx, w, h, t, images, cfg, u);

  const reveal = easeOutExpo(clamp((t % 5.5) / 1.0, 0, 1));
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.textAlign = "center";

  if (t < 5.5) {
    ctx.fillStyle = "#D4D4D8";
    ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(`${cfg.editionLabel} · CLASSIFIED ARCHIVE PREVIEW`, w / 2, h * 0.66);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `400 ${Math.round((isPortrait ? 78 : 112) * u)}px ${FONT_POSTER}`;
    ctx.fillText(
      cfg.allowDropsClearPhotosInTeasers ? cfg.dropTitle.toUpperCase() : "REDACTED SILHOUETTES",
      w / 2,
      h * 0.75
    );
  } else if (t < 11.5) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `400 ${Math.round((isPortrait ? 76 : 104) * u)}px ${FONT_POSTER}`;
    ctx.fillText(
      cfg.allowDropsClearPhotosInTeasers ? "LIMITED RUNWAY PREVIEW" : "SILHOUETTE VEIL · ZERO SPOILERS",
      w / 2,
      h * 0.72
    );
    ctx.fillStyle = "#D4D4D8";
    ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText("SMALL-BATCH & ONE-OF-ONE · ACCOUNT-BASED ACCESS", w / 2, h * 0.79);
  } else {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${Math.round((isPortrait ? 66 : 96) * u)}px ${FONT_SYNE}`;
    ctx.fillText("DROPS COMING SOON", w / 2, h * 0.71);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = `500 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(
      (cfg.customCtaLabel || "JOIN EARLY ACCESS LIST · KNITX CORE IS LIVE").toUpperCase(),
      w / 2,
      h * 0.78
    );
  }
  ctx.restore();
}

function renderCore8ColorsCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  colors: CoreColor[],
  theme: ThemePalette,
  u: number
): void {
  const isPortrait = h > w;
  const ed = resolveEditorialColors(cfg, theme);
  const padX = isPortrait ? 48 * u : 80 * u;

  if (t < 4.0) {
    drawCoverImage(
      ctx,
      images.core8ColorMacro ?? images.coreColorwaysStack,
      0,
      0,
      w,
      h,
      lerp(1.02, 1.12, t / 4.0),
      0,
      0,
      0.86,
      ed.isMono ? 1 : 0
    );
    drawScrimGradient(ctx, w, h, 0.42, 0.25, 0.75);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = `800 ${Math.round((isPortrait ? 78 : 114) * u)}px ${FONT_SYNE}`;
    ctx.fillText(`${colors.length} MINERAL COLORS`, w / 2, h * 0.48);
    ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(
      `128 BPM LOOKBOOK CUTS · ${(cfg.gsmRangeLabel || "240–460 GSM").toUpperCase()}`,
      w / 2,
      h * 0.56
    );
    return;
  }

  if (t < 10.5) {
    const local = t - 4.0;
    const perColor = 6.5 / Math.max(1, colors.length);
    const idx = Math.min(colors.length - 1, Math.floor(local / perColor));
    const activeColor = colors[idx];
    const lightBg = isLightHex(activeColor.hex);
    const ink = lightBg ? "#111113" : "#FFFFFF";

    ctx.fillStyle = activeColor.hex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = lightBg ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, w, h);

    const lookKeys: TrailerImageKey[] = [
      "coreHoodieObsidian",
      "coreColorwaysStack",
      "coreHoodieSlate",
      "coreSweatshirtSand",
      "coreJoggerSet",
      "coreCampaignDuo",
      "coreNavyRustDuo",
      "core8ColorMacro",
    ];
    const cardW = isPortrait ? w - padX * 2 : w * 0.44;
    const cardH = isPortrait ? h * 0.4 : h * 0.62;
    const cardX = isPortrait ? padX : w - padX - cardW;
    const cardY = isPortrait ? 120 * u : (h - cardH) / 2;

    drawCoverImage(
      ctx,
      images[lookKeys[idx % lookKeys.length]] ?? images.coreHoodieSlate,
      cardX,
      cardY,
      cardW,
      cardH,
      1.05,
      0,
      0,
      0.96,
      ed.isMono ? 1 : 0
    );

    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(
      `TONE ${String(idx + 1).padStart(2, "0")} / ${String(colors.length).padStart(2, "0")} · ${activeColor.hex.toUpperCase()}`,
      padX,
      isPortrait ? h * 0.64 : h * 0.42
    );

    ctx.font = `800 ${Math.round((isPortrait ? 60 : 80) * u)}px ${FONT_SYNE}`;
    const lines = wrapLines(
      ctx,
      activeColor.name.toUpperCase(),
      isPortrait ? w - padX * 2 : w * 0.44
    );
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(
        lines[i],
        padX,
        (isPortrait ? h * 0.72 : h * 0.52) + i * 74 * u
      );
    }
    return;
  }

  // 10.5 - 14.0s: Lockup
  const local = t - 10.5;
  ctx.fillStyle = ed.lightBg;
  ctx.fillRect(0, 0, w, h);
  drawCoverImage(
    ctx,
    images.coreNavyRustDuo ?? images.coreCampaignDuo,
    padX,
    isPortrait ? 120 * u : 94 * u,
    w - padX * 2,
    isPortrait ? h * 0.44 : h * 0.48,
    lerp(1.01, 1.08, clamp(local / 3.5, 0, 1)),
    0,
    0,
    0.98,
    ed.isMono ? 1 : 0
  );

  const barY =
    (isPortrait ? 120 * u : 94 * u) + (isPortrait ? h * 0.44 : h * 0.48) + 34 * u;
  drawSwatchBar(
    ctx,
    colors,
    padX,
    barY,
    w - padX * 2,
    46 * u,
    clamp(local / 1.0, 0, 1),
    u,
    true,
    ed.lightInk,
    "rgba(0,0,0,0.16)"
  );

  ctx.fillStyle = ed.lightInk;
  ctx.textAlign = "left";
  ctx.font = `800 ${Math.round((isPortrait ? 52 : 68) * u)}px ${FONT_SYNE}`;
  ctx.fillText("MONOCHROME CORE SETS", padX, barY + 126 * u);

  ctx.fillStyle = "#52525B";
  ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
  ctx.fillText("HOODIE 460 GSM + SWEATSHIRT 440 GSM + JOGGER 400 GSM", padX, barY + 164 * u);
}

function renderFestiveCampaignCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  colors: CoreColor[],
  theme: ThemePalette,
  u: number
): void {
  const isPortrait = h > w;
  const accent = theme.accent || "#111113";
  const brand = (cfg.brandName || "KNITX").toUpperCase();
  const effect: AmbientEffect = cfg.ambientEffect ?? "none";
  const badge = (
    cfg.seasonalBadgeText ||
    (cfg.themePreset
      ? `${cfg.themePreset.replace("_", " ").toUpperCase()} EDITION`
      : "SEASONAL EDITION")
  ).toUpperCase();
  const padX = isPortrait ? 52 * u : 80 * u;

  ctx.fillStyle = theme.bg || "#FFFFFF";
  ctx.fillRect(0, 0, w, h);

  if (t < 5.5) {
    drawCoverImage(
      ctx,
      images.coreNavyRustDuo ?? images.coreCampaignDuo,
      0,
      0,
      w,
      h,
      lerp(1.03, 1.12, t / 5.5),
      0,
      0,
      0.88
    );
    drawScrimGradient(ctx, w, h, 0.44, 0.25, 0.8);
    drawAmbientParticles(ctx, w, h, t, effect, accent, u);

    ctx.textAlign = "center";
    ctx.fillStyle = "#E7E5E0";
    ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText(badge, w / 2, h * 0.4);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round((isPortrait ? 86 : 118) * u)}px ${FONT_SERIF}`;
    ctx.fillText(
      (cfg.customHeadlineOverride || `${brand} SEASONAL`).toUpperCase(),
      w / 2,
      h * 0.5
    );

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `500 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillText("HEAVYWEIGHT CORE ESSENTIALS & GIFTING SETS", w / 2, h * 0.59);
    return;
  }

  const local = t - 5.5;
  drawCoverImage(
    ctx,
    images.coreSweatshirtSand ?? images.coreHoodieSlate,
    padX,
    isPortrait ? 124 * u : 94 * u,
    w - padX * 2,
    isPortrait ? h * 0.42 : h * 0.48,
    lerp(1.0, 1.08, clamp(local / 10.5, 0, 1))
  );

  drawAmbientParticles(ctx, w, h, t, effect, accent, u);

  const barY =
    (isPortrait ? 124 * u : 94 * u) + (isPortrait ? h * 0.42 : h * 0.48) + 32 * u;
  drawSwatchBar(
    ctx,
    colors,
    padX,
    barY,
    w - padX * 2,
    36 * u,
    clamp(local / 1.1, 0, 1),
    u,
    false,
    theme.muted,
    theme.border || "rgba(0,0,0,0.16)"
  );

  ctx.fillStyle = theme.ink;
  ctx.textAlign = "left";
  ctx.font = `800 ${Math.round((isPortrait ? 52 : 68) * u)}px ${FONT_SYNE}`;
  ctx.fillText(badge, padX, barY + 104 * u);

  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${Math.round(18 * u)}px ${FONT_MONO}`;
  ctx.fillText(
    (
      cfg.customCtaLabel ||
      `${brand} CORE · ${(cfg.gsmRangeLabel || "240–460 GSM").toUpperCase()}`
    ).toUpperCase(),
    padX,
    barY + 144 * u
  );
}

function renderComingSoonLoopCut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig,
  colors: CoreColor[],
  theme: ThemePalette,
  u: number
): void {
  const isPortrait = h > w;
  const ed = resolveEditorialColors(cfg, theme);
  const brand = (cfg.brandName || "KNITX").toUpperCase();
  const loopPhase = (t % 10.0) / 10.0;
  const pulse = 0.5 + 0.5 * Math.sin(loopPhase * Math.PI * 2);

  ctx.fillStyle = "#050506";
  ctx.fillRect(0, 0, w, h);

  drawCoverImage(
    ctx,
    cfg.allowDropsClearPhotosInTeasers
      ? images.heroCampaign ?? images.coreHoodieObsidian
      : images.dropsShadowRunway ?? images.coreHoodieObsidian,
    0,
    0,
    w,
    h,
    1.03 + 0.06 * pulse,
    0,
    -0.02,
    0.8,
    ed.isMono ? 1 : 0.25
  );
  drawScrimGradient(ctx, w, h, 0.48, 0.34, 0.84);

  if (cfg.ambientEffect && cfg.ambientEffect !== "none") {
    drawAmbientParticles(ctx, w, h, t, cfg.ambientEffect, ed.subtleAccent, u);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#D4D4D8";
  ctx.font = `600 ${Math.round(17 * u)}px ${FONT_MONO}`;
  ctx.fillText(`${brand} · COMING SOON`, w / 2, h * 0.39);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 ${Math.round((isPortrait ? 72 : 108) * u)}px ${FONT_SYNE}`;
  const headline = (cfg.customHeadlineOverride || "CUTTING SOON").toUpperCase();
  const lines = wrapLines(ctx, headline, w * 0.84).slice(0, 2);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], w / 2, h * 0.49 + i * 96 * u);
  }

  drawSwatchBar(
    ctx,
    colors,
    w * 0.22,
    h * 0.68,
    w * 0.56,
    14 * u,
    1,
    u,
    false,
    "#FFFFFF",
    "rgba(255,255,255,0.22)"
  );

  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = `500 ${Math.round(17 * u)}px ${FONT_MONO}`;
  ctx.fillText(
    (cfg.customCtaLabel || "JOIN EARLY ACCESS LIST").toUpperCase(),
    w / 2,
    h * 0.76
  );
}

export function renderTrailerFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig
): void {
  const cutId: CampaignCutId = cfg.cutId ?? "knitx_manifesto";
  const cut = getCampaignCutMeta(cutId);
  const clamped = clamp(t, 0, cut.duration);
  const act = getActiveAct(clamped, cutId);
  const isPortrait = h > w;
  const u = Math.min(w, h) / 1000;
  const colors = resolveActiveColors(cfg);
  const theme = resolveTheme(cfg);
  const ed = resolveEditorialColors(cfg, theme);
  const brand = (cfg.brandName || "KNITX").toUpperCase();

  const beatPeriod = 60 / cut.bpm;
  const beatPhase = (clamped % beatPeriod) / beatPeriod;
  const beatPulse = Math.max(0, 1 - beatPhase * 4.5);

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  switch (cutId) {
    case "core_launch":
      renderCoreLaunchCut(ctx, w, h, clamped, images, cfg, colors, theme, u);
      break;
    case "drops_glimpse":
      renderDropsGlimpseCut(ctx, w, h, clamped, images, cfg, u);
      break;
    case "core_8_colors":
      renderCore8ColorsCut(ctx, w, h, clamped, images, cfg, colors, theme, u);
      break;
    case "festive_campaign":
      renderFestiveCampaignCut(ctx, w, h, clamped, images, cfg, colors, theme, u);
      break;
    case "coming_soon_loop":
      renderComingSoonLoopCut(ctx, w, h, clamped, images, cfg, colors, theme, u);
      break;
    case "knitx_manifesto":
    default:
      renderHouseManifestoCut(ctx, w, h, clamped, images, cfg, colors, theme, u);
      break;
  }

  // Optional subtle WebGL2 film-grade optical finishing pass over real photography
  const opticalIntensity = clamp(cfg.shaderIntensity ?? 0.65, 0, 1.5);
  const canvasEl = (ctx as { canvas?: unknown }).canvas;
  if (
    typeof HTMLCanvasElement !== "undefined" &&
    canvasEl instanceof HTMLCanvasElement &&
    opticalIntensity > 0.02
  ) {
    const gradeMode: FilmGradeMode = cfg.backgroundStyle ?? "editorial_photo";
    const graded = getSharedTrailerWebGLCompositor().gradeCanvas(canvasEl, {
      time: clamped,
      width: w,
      height: h,
      mode: gradeMode,
      accentHex: ed.subtleAccent,
      shaderIntensity: opticalIntensity,
      chromaticAmount: clamp(cfg.chromaticAmount ?? 0.25, 0, 1),
      grainAmount: clamp(cfg.grainAmount ?? 0.3, 0, 1),
      beatFlash: clamp((cfg.beatFlash ?? 0.5) * beatPulse, 0, 1),
    });
    if (graded) {
      ctx.drawImage(graded, 0, 0, w, h);
    }
  }

  const isLightHud =
    act.theme === "light" &&
    (cutId === "knitx_manifesto"
      ? clamped >= 12.5 && clamped < 18.5 || clamped >= 28.0
      : cutId === "core_launch" ||
        (cutId === "core_8_colors" && clamped >= 10.5) ||
        (cutId === "festive_campaign" && isLightHex(theme.bg)));

  drawFilmGrain(ctx, w, h, clamped, isLightHud, cfg.grainAmount ?? 0.3);

  if (!isPortrait) {
    const barH = 26 * u;
    ctx.fillStyle = isLightHud ? "rgba(0,0,0,0.04)" : "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
  }

  const hudPadX = isPortrait ? 38 * u : 46 * u;
  const hudTopY = isPortrait ? 50 * u : 58 * u;
  const hudBottomY = h - (isPortrait ? 44 * u : 50 * u);
  const hudInk = isLightHud ? "#0A0A0A" : "#FFFFFF";
  const hudMuted = isLightHud ? "rgba(10,10,10,0.58)" : "rgba(255,255,255,0.68)";
  const hudBar = isLightHud ? "#111113" : "#E7E5E0";

  ctx.save();
  ctx.font = `600 ${Math.round(14 * u)}px ${FONT_MONO}`;
  ctx.textBaseline = "middle";

  ctx.fillStyle = hudBar;
  ctx.fillRect(hudPadX, hudTopY - 4 * u, 8 * u, 8 * u);
  ctx.fillStyle = hudInk;
  ctx.textAlign = "left";
  ctx.fillText(`${brand} · ${cut.shortLabel}`, hudPadX + 16 * u, hudTopY);

  ctx.textAlign = "right";
  ctx.fillStyle = hudMuted;
  ctx.fillText(
    `REC ● ${formatTimecode(clamped, cutId)} · 24FPS`,
    w - hudPadX,
    hudTopY
  );

  ctx.textAlign = "left";
  ctx.fillStyle = hudMuted;
  ctx.fillText(
    `ACT ${act.index} / ${String(cut.acts.length).padStart(2, "0")} · ${act.title}`,
    hudPadX,
    hudBottomY
  );

  const barW = (isPortrait ? 190 : 250) * u;
  const barX = w - hudPadX - barW;
  const barY = hudBottomY - 2 * u;
  ctx.fillStyle = isLightHud ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.2)";
  ctx.fillRect(barX, barY, barW, 4 * u);
  ctx.fillStyle = hudBar;
  ctx.fillRect(barX, barY, barW * (clamped / cut.duration), 4 * u);
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// PROCEDURAL WEB AUDIO API SOUNDTRACK & MULTI-SFX ENGINE
// ============================================================================

type BrowserWindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export class TrailerAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private frequencyData: Uint8Array<ArrayBuffer> | null = null;

  private timerId: number | null = null;
  private isPlaying = false;
  private isMuted = false;
  private activeCutId: CampaignCutId = "knitx_manifesto";
  private soundProfile: TrailerSoundProfile = "auto";
  private timelineAnchorSec = 0;
  private audioClockAnchorSec = 0;
  private lastScheduledStep = -1;

  private getStepDuration(): number {
    const bpm = getCampaignCutMeta(this.activeCutId).bpm;
    return 60 / bpm / 4;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    }

    const win = window as BrowserWindowWithWebkitAudio;
    const AudioCtx = window.AudioContext || win.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = this.isMuted ? 0 : 0.74;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.72;
    this.frequencyData = new Uint8Array(
      new ArrayBuffer(analyser.frequencyBinCount)
    );

    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);

    try {
      this.exportDest = ctx.createMediaStreamDestination();
      comp.connect(this.exportDest);
    } catch {
      this.exportDest = null;
    }

    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }

    this.ctx = ctx;
    this.masterGain = master;
    this.analyser = analyser;
    this.noiseBuffer = buffer;
    return ctx;
  }

  public setCut(cutId: CampaignCutId): void {
    this.activeCutId = cutId;
  }

  public setSoundProfile(profile: TrailerSoundProfile): void {
    this.soundProfile = profile;
  }

  public start(currentTimelineSec: number, cutId?: CampaignCutId): void {
    if (cutId) this.activeCutId = cutId;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const maxDuration = getCutDuration(this.activeCutId);
    const stepDuration = this.getStepDuration();
    this.timelineAnchorSec = clamp(currentTimelineSec, 0, maxDuration);
    this.audioClockAnchorSec = ctx.currentTime;
    this.lastScheduledStep = Math.floor(this.timelineAnchorSec / stepDuration) - 1;
    this.isPlaying = true;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
    this.timerId = window.setInterval(() => this.schedulerTick(), 28);
    this.schedulerTick();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null && typeof window !== "undefined") {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public seek(newTimelineSec: number): void {
    const maxDuration = getCutDuration(this.activeCutId);
    const stepDuration = this.getStepDuration();
    const ctx = this.ctx;
    if (!ctx) {
      this.timelineAnchorSec = clamp(newTimelineSec, 0, maxDuration);
      return;
    }
    this.timelineAnchorSec = clamp(newTimelineSec, 0, maxDuration);
    this.audioClockAnchorSec = ctx.currentTime;
    this.lastScheduledStep = Math.floor(this.timelineAnchorSec / stepDuration) - 1;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.74,
        this.ctx.currentTime,
        0.025
      );
    }
  }

  public previewSfx(sfxName: TrailerSfxName): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const when = ctx.currentTime + 0.015;
    switch (sfxName) {
      case "sub_boom":
        this.playSubDropBoom(when);
        break;
      case "laser_slice":
        this.playLaserSlice(when);
        break;
      case "camera_shutter":
        this.playCameraShutter(when);
        break;
      case "tape_stop":
        this.playTapeStop(when);
        break;
      case "glitch_zap":
        this.playGlitchZap(when);
        break;
      case "riser_whoosh":
        this.playRiserWhoosh(when);
        break;
      case "brass_stab":
        this.playBrassStab(when);
        break;
      case "glass_chime":
        this.playGlassChime(when);
        break;
      case "firework_pop":
        this.playFireworkPop(when);
        break;
      case "snare_clap":
        this.playSnareClap(when);
        break;
      case "hihat_roll":
        this.playHiHatRoll(when);
        break;
      case "radar_ping":
        this.playRadarPing(when);
        break;
    }
  }

  public getExportAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    if (!this.exportDest) return null;
    const tracks = this.exportDest.stream.getAudioTracks();
    return tracks.length > 0 ? tracks[0] : null;
  }

  public getFrequencyBars(count: number): number[] {
    if (!this.analyser || !this.frequencyData) {
      return new Array<number>(count).fill(0.08);
    }
    this.analyser.getByteFrequencyData(this.frequencyData);
    const out: number[] = [];
    const bins = this.frequencyData.length;
    for (let i = 0; i < count; i += 1) {
      const idx = Math.min(bins - 1, Math.floor((i / count) * bins * 0.8));
      out.push(clamp(this.frequencyData[idx] / 255, 0.08, 1));
    }
    return out;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.analyser = null;
    this.exportDest = null;
  }

  private resolveEffectiveProfile(): Exclude<TrailerSoundProfile, "auto"> {
    if (this.soundProfile !== "auto") return this.soundProfile;
    switch (this.activeCutId) {
      case "drops_glimpse":
        return "dark_glitch";
      case "core_8_colors":
        return "hyper_808";
      case "festive_campaign":
        return "festive_perc";
      case "coming_soon_loop":
        return "luxury_ambient";
      case "knitx_manifesto":
      case "core_launch":
      default:
        return "cinema_brass";
    }
  }

  private schedulerTick(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const maxDuration = getCutDuration(this.activeCutId);
    const stepDuration = this.getStepDuration();
    const elapsed = this.ctx.currentTime - this.audioClockAnchorSec;
    const currentTimeline = this.timelineAnchorSec + elapsed;
    const lookaheadTimeline = Math.min(maxDuration, currentTimeline + 0.14);

    const maxStep = Math.floor(lookaheadTimeline / stepDuration);
    while (this.lastScheduledStep < maxStep) {
      this.lastScheduledStep += 1;
      const step = this.lastScheduledStep;
      const stepTimelineSec = step * stepDuration;
      if (stepTimelineSec < 0 || stepTimelineSec >= maxDuration) continue;

      const scheduleAtAudioSec =
        this.audioClockAnchorSec + (stepTimelineSec - this.timelineAnchorSec);
      if (scheduleAtAudioSec >= this.ctx.currentTime - 0.03) {
        this.triggerStep(
          step,
          stepTimelineSec,
          Math.max(this.ctx.currentTime, scheduleAtAudioSec),
          stepDuration
        );
      }
    }
  }

  private triggerStep(
    step: number,
    timelineSec: number,
    when: number,
    stepDuration: number
  ): void {
    const profile = this.resolveEffectiveProfile();
    const isBeat = step % 4 === 0;
    const isSnare = step % 8 === 4;
    const isOffbeat = step % 4 === 2;

    if (this.activeCutId === "knitx_manifesto") {
      if (step === 0) this.playLaserSlice(when);
      if (Math.abs(timelineSec - 4.5) < stepDuration) this.playSubDropBoom(when);
      if (Math.abs(timelineSec - 12.5) < stepDuration) this.playBrassStab(when);
      if (Math.abs(timelineSec - 18.5) < stepDuration) this.playTapeStop(when);
      if (Math.abs(timelineSec - 23.5) < stepDuration) this.playRiserWhoosh(when);
      if (Math.abs(timelineSec - 28.0) < stepDuration) this.playSubDropBoom(when);
      if (timelineSec >= 18.5 && timelineSec < 23.5) {
        if (step % 8 === 0) this.playRadarPing(when);
        if (step % 4 === 2) this.playCameraShutter(when);
        return;
      }
    }

    if (profile === "dark_glitch") {
      if (step % 8 === 0) this.playSubDropBoom(when);
      if (step % 4 === 2) this.playRadarPing(when);
      if (step % 16 === 6) this.playGlitchZap(when);
      if (step % 16 === 14) this.playCameraShutter(when);
      return;
    }

    if (profile === "hyper_808") {
      if (isBeat) this.playKick(when, 0.62);
      if (isSnare) this.playSnareClap(when);
      if (step % 16 === 12) this.playHiHatRoll(when);
      if (step % 8 === 0) this.playBassTone(55, 0.3, 0.34, "sawtooth", when);
      return;
    }

    if (profile === "festive_perc") {
      if (isBeat) this.playKick(when, 0.48);
      if (isSnare) this.playSnareClap(when);
      if (step % 8 === 0) this.playGlassChime(when);
      if (step % 16 === 12) this.playFireworkPop(when);
      return;
    }

    if (profile === "luxury_ambient") {
      if (step % 16 === 0) {
        this.playPadChord([110, 164.81, 220, 261.63], 1.9, 0.14, when);
      }
      if (step % 16 === 8) this.playGlassChime(when);
      return;
    }

    if (isBeat) this.playKick(when, 0.56);
    if (isSnare) this.playSnareClap(when);
    if (isOffbeat) this.playNoiseTick(when, 0.03, 6800, 0.08);
    if (step % 16 === 0) {
      this.playBrassStab(when);
      this.playPadChord([220, 277.18, 329.63, 415.3], 1.7, 0.12, when);
    }
  }

  public playSubDropBoom(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, when);
    osc.frequency.exponentialRampToValueAtTime(28, when + 0.72);
    gain.gain.setValueAtTime(0.85, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.95);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 1.0);
    this.playNoiseTick(when, 0.14, 950, 0.2);
  }

  public playLaserSlice(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(2800, when);
    osc.frequency.exponentialRampToValueAtTime(140, when + 0.24);
    gain.gain.setValueAtTime(0.28, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.26);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.28);
  }

  public playCameraShutter(when: number): void {
    this.playNoiseTick(when, 0.025, 4200, 0.26);
    this.playNoiseTick(when + 0.045, 0.025, 5800, 0.2);
  }

  public playTapeStop(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, when);
    osc.frequency.exponentialRampToValueAtTime(32, when + 0.45);
    gain.gain.setValueAtTime(0.35, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.48);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.5);
  }

  public playGlitchZap(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(920, when);
    osc.frequency.setValueAtTime(240, when + 0.04);
    osc.frequency.setValueAtTime(1380, when + 0.08);
    gain.gain.setValueAtTime(0.22, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.16);
  }

  public playRiserWhoosh(when: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(220, when);
    filter.frequency.exponentialRampToValueAtTime(4400, when + 0.65);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, when);
    gain.gain.linearRampToValueAtTime(0.32, when + 0.58);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.72);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(when);
    src.stop(when + 0.75);
  }

  public playBrassStab(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const freqs = [110, 164.81, 220];
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1900, when);
    filter.frequency.exponentialRampToValueAtTime(520, when + 0.45);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.5);
    filter.connect(gain);
    gain.connect(this.masterGain);
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freqs[i], when);
      osc.connect(filter);
      osc.start(when);
      osc.stop(when + 0.52);
    }
  }

  public playGlassChime(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const freqs = [880, 1318.5, 1760];
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[i], when + i * 0.03);
      gain.gain.setValueAtTime(0.14, when + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(when + i * 0.03);
      osc.stop(when + 0.68);
    }
  }

  public playFireworkPop(when: number): void {
    this.playNoiseTick(when, 0.06, 1800, 0.25);
    this.playGlassChime(when + 0.05);
  }

  public playSnareClap(when: number): void {
    this.playNoiseTick(when, 0.09, 2400, 0.24);
    this.playNoiseTick(when + 0.015, 0.07, 3600, 0.16);
  }

  public playHiHatRoll(when: number): void {
    for (let i = 0; i < 4; i += 1) {
      this.playNoiseTick(when + i * 0.045, 0.025, 7600, 0.1 + i * 0.03);
    }
  }

  public playRadarPing(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, when);
    gain.gain.setValueAtTime(0.22, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.42);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.45);
  }

  private playKick(when: number, level: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(125, when);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.14);
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.25);
  }

  private playBassTone(
    freq: number,
    dur: number,
    level: number,
    type: OscillatorType,
    when: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(type === "sawtooth" ? 420 : 220, when);
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }

  private playPadChord(
    freqs: number[],
    dur: number,
    level: number,
    when: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, when);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
    filter.connect(gain);
    gain.connect(this.masterGain);
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freqs[i], when);
      osc.connect(filter);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  }

  private playNoiseTick(
    when: number,
    dur: number,
    cutoffHz: number,
    level: number
  ): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(cutoffHz, when);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(when);
    src.stop(when + dur + 0.02);
  }
}

export function previewSfx(
  sfxName: TrailerSfxName,
  engine?: TrailerAudioEngine | null
): void {
  if (engine) {
    engine.previewSfx(sfxName);
    return;
  }
  const temp = new TrailerAudioEngine();
  temp.previewSfx(sfxName);
}
