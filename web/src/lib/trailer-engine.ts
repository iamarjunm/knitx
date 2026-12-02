import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";

export type TrailerAspect = "16:9" | "9:16";

export interface TrailerAct {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  start: number;
  end: number;
  theme: "dark" | "light";
}

export interface TrailerRenderConfig {
  brandName: string;
  accentColor: string;
  editionLabel: string;
  dropTitle: string;
  dropSubtitle: string;
  coreTitle: string;
  coreLaunchOffsetDays: number;
}

export type TrailerImageKey = keyof typeof FLAGSHIP_MEDIA;
export type TrailerImageMap = Partial<Record<TrailerImageKey, HTMLImageElement>>;

export const TRAILER_DURATION = 36.0;

export const TRAILER_ACTS: readonly TrailerAct[] = [
  {
    id: "signal",
    index: "01",
    title: "THE SIGNAL",
    subtitle: "ZERO DEADSTOCK · OBSIDIAN SEAM IGNITION",
    start: 0.0,
    end: 4.2,
    theme: "dark",
  },
  {
    id: "strobe",
    index: "02",
    title: "RUNWAY STROBE",
    subtitle: "124 BPM BRUTALIST GARMENT CUTS",
    start: 4.2,
    end: 9.0,
    theme: "dark",
  },
  {
    id: "monsoon",
    index: "03",
    title: "MONSOON CONCRETE",
    subtitle: "EDITION 01 · KINETIC TITLE SLAM",
    start: 9.0,
    end: 14.5,
    theme: "dark",
  },
  {
    id: "one-of-one",
    index: "04",
    title: "ONE OF ONE",
    subtitle: "RUNWAY ELEVATOR TRIPTYCH · NUMBERED EDITIONS",
    start: 14.5,
    end: 20.0,
    theme: "dark",
  },
  {
    id: "veil",
    index: "05",
    title: "THE VEIL",
    subtitle: "VEILED SILHOUETTES · ACCOUNT-BASED ACCESS",
    start: 20.0,
    end: 24.5,
    theme: "dark",
  },
  {
    id: "core",
    index: "06",
    title: "KNITX CORE",
    subtitle: "GALLERY WHITE SNAP · 6 MINERAL COLORWAYS",
    start: 24.5,
    end: 29.5,
    theme: "light",
  },
  {
    id: "atelier",
    index: "07",
    title: "THE ATELIER",
    subtitle: "CUT ONLY WHEN CLAIMED · COMMUNITY CREATORS",
    start: 29.5,
    end: 32.8,
    theme: "light",
  },
  {
    id: "finale",
    index: "08",
    title: "MONUMENTAL FINALE",
    subtitle: "PURE GALLERY MONOLITH · JOIN WAITLIST",
    start: 32.8,
    end: 36.0,
    theme: "light",
  },
] as const;

const CORE_SWATCHES = [
  { name: "CHALK BONE", hex: "#F2EFE9" },
  { name: "WARM SAND", hex: "#C8BFA8" },
  { name: "MINERAL SLATE", hex: "#6E7378" },
  { name: "DEEP ESPRESSO", hex: "#332924" },
  { name: "WASHED OBSIDIAN", hex: "#161618" },
  { name: "SAGE STONE", hex: "#6D7469" },
] as const;

const STROBE_SEQUENCE: readonly TrailerImageKey[] = [
  "heroCampaign",
  "dropBomberStudio",
  "knit1of1",
  "bomber1of1",
  "chainStitchTee",
  "coreHoodieSlate",
  "mysterySilhouette",
  "atelierSunlit",
];

const STROBE_WORDS = [
  "NOT FOR",
  "EVERYONE.",
  "CUT TO",
  "ORDER.",
  "HEAVY",
  "WEIGHT.",
  "NEVER",
  "REMADE.",
] as const;

const FONT_POSTER = '"Anton", Impact, "Arial Black", sans-serif';
const FONT_SYNE = '"Syne", "Space Grotesk", sans-serif';
const FONT_SANS = '"Space Grotesk", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", monospace';

export function getActiveAct(t: number): TrailerAct {
  const clamped = clamp(t, 0, TRAILER_DURATION);
  for (let i = 0; i < TRAILER_ACTS.length; i += 1) {
    const act = TRAILER_ACTS[i];
    if (clamped >= act.start && clamped < act.end) {
      return act;
    }
  }
  return TRAILER_ACTS[TRAILER_ACTS.length - 1];
}

export function formatTimecode(t: number): string {
  const clamped = Math.max(0, Math.min(TRAILER_DURATION, t));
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

function easeOutCubic(x: number): number {
  const c = clamp(x, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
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
        data[i + 3] = 28;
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
  isLight: boolean
): void {
  const pattern = getGrainPattern(ctx);
  if (!pattern) return;
  const tick = Math.floor(t * 24);
  const ox = ((tick * 53) % 128) - 64;
  const oy = ((tick * 97) % 128) - 64;
  ctx.save();
  ctx.globalAlpha = isLight ? 0.08 : 0.14;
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
    grad.addColorStop(0, "#121215");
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

function drawChromaticText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  accentColor: string,
  glitchAmount: number
): void {
  if (glitchAmount > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(glitchAmount * 0.65, 0, 0.75);
    ctx.fillStyle = accentColor;
    ctx.fillText(text, x - glitchAmount * 14, y + glitchAmount * 2);
    ctx.fillStyle = "#38BDF8";
    ctx.fillText(text, x + glitchAmount * 14, y - glitchAmount * 2);
    ctx.restore();
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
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

export function renderTrailerFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  images: TrailerImageMap,
  cfg: TrailerRenderConfig
): void {
  const clamped = clamp(t, 0, TRAILER_DURATION);
  const act = getActiveAct(clamped);
  const isPortrait = h > w;
  const u = Math.min(w, h) / 1000;
  const accent = cfg.accentColor || "#E11D2E";
  const brand = (cfg.brandName || "KNITX").toUpperCase();

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // =========================================================================
  // ACT 01 (0.0 - 4.2s): THE SIGNAL
  // =========================================================================
  if (clamped < 4.2) {
    const p = clamped / 4.2;
    ctx.fillStyle = "#050506";
    ctx.fillRect(0, 0, w, h);

    // Subtle faint veiled garment pulse
    const veilAlpha = 0.08 + 0.14 * Math.sin(clamped * 3.1) * smoothstep(0.4, 2.2, clamped);
    if (veilAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = clamp(veilAlpha, 0, 0.25);
      drawCoverImage(
        ctx,
        images.mysterySilhouette,
        0,
        0,
        w,
        h,
        lerp(1.06, 1.15, p),
        0,
        -0.1,
        0.75,
        0.9
      );
      ctx.restore();
    }

    // Architectural grid hairlines
    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.lineWidth = Math.max(1, u * 1.2);
    const cols = isPortrait ? 4 : 8;
    const rows = isPortrait ? 8 : 4;
    for (let c = 1; c < cols; c += 1) {
      const gx = (w / cols) * c;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r += 1) {
      const gy = (h / rows) * r;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Crimson laser seam slicing across screen center
    const seamProgress = easeOutExpo(clamp((clamped - 0.18) / 1.05, 0, 1));
    const seamW = w * seamProgress;
    const seamX = (w - seamW) / 2;
    const cy = h * 0.5;

    ctx.save();
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 24 * u;
    ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath();
    ctx.moveTo(seamX, cy);
    ctx.lineTo(seamX + seamW, cy);
    ctx.stroke();
    ctx.restore();

    // Kinetic Manifesto Flashes
    const manifesto = [
      { text: "0% DEADSTOCK", start: 0.75, end: 1.55 },
      { text: "ZERO RESTOCKS", start: 1.55, end: 2.35 },
      { text: "CUT ONLY WHEN CLAIMED", start: 2.35, end: 3.15 },
      { text: brand, start: 3.15, end: 4.02 },
    ];

    for (let i = 0; i < manifesto.length; i += 1) {
      const item = manifesto[i];
      if (clamped >= item.start && clamped < item.end) {
        const local = (clamped - item.start) / (item.end - item.start);
        const punch = 1 + (1 - easeOutExpo(clamp(local * 4, 0, 1))) * 0.16;
        const glitch = local < 0.18 ? 1 - local / 0.18 : 0;

        ctx.save();
        ctx.translate(w / 2, h / 2 - 22 * u);
        ctx.scale(punch, punch);
        ctx.font = `700 ${Math.round((i === 3 ? 168 : isPortrait ? 78 : 108) * u)}px ${i === 3 ? FONT_SYNE : FONT_POSTER}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        drawChromaticText(ctx, item.text, 0, 0, "#FFFFFF", accent, glitch);
        ctx.restore();

        ctx.font = `500 ${Math.round(16 * u)}px ${FONT_MONO}`;
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.textAlign = "center";
        ctx.fillText(
          `${cfg.editionLabel} · NUMBERED ARCHIVAL STREETWEAR`,
          w / 2,
          h / 2 + 78 * u
        );
      }
    }

    // Strobe white flash transition at end of Act 01
    if (clamped > 3.98) {
      const flash = smoothstep(3.98, 4.2, clamped);
      ctx.fillStyle = `rgba(255,255,255,${flash * 0.92})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // =========================================================================
  // ACT 02 (4.2 - 9.0s): RUNWAY STROBE
  // =========================================================================
  else if (clamped < 9.0) {
    if (clamped >= 8.72) {
      // Dramatic silence & tension blackout before MONSOON CONCRETE impact
      ctx.fillStyle = "#040405";
      ctx.fillRect(0, 0, w, h);
      const pulse = 1 + 0.35 * Math.sin((clamped - 8.72) * 35);
      const sq = 16 * u * pulse;
      ctx.fillStyle = accent;
      ctx.fillRect(w / 2 - sq / 2, h / 2 - sq / 2, sq, sq);
    } else {
      const beatLen = 0.565;
      const rawIdx = Math.floor((clamped - 4.2) / beatLen);
      const idx = clamp(rawIdx, 0, STROBE_SEQUENCE.length - 1);
      const beatLocal = clamp(((clamped - 4.2) - idx * beatLen) / beatLen, 0, 1);
      const key = STROBE_SEQUENCE[idx];
      const img = images[key];
      const zoom = lerp(1.18, 1.03, easeOutCubic(beatLocal));
      const panSign = idx % 2 === 0 ? 1 : -1;

      ctx.fillStyle = "#060608";
      ctx.fillRect(0, 0, w, h);

      if (idx % 3 === 1) {
        // Vertical split frame slide
        const splitSlide = easeOutExpo(clamp(beatLocal * 2.4, 0, 1));
        const halfW = w / 2;
        drawCoverImage(
          ctx,
          img,
          0,
          lerp(-h * 0.25, 0, splitSlide),
          halfW - u * 2,
          h,
          zoom,
          panSign * 0.25,
          0,
          0.95
        );
        const altKey = STROBE_SEQUENCE[(idx + 3) % STROBE_SEQUENCE.length];
        drawCoverImage(
          ctx,
          images[altKey],
          halfW + u * 2,
          lerp(h * 0.25, 0, splitSlide),
          halfW - u * 2,
          h,
          zoom,
          -panSign * 0.2,
          0,
          0.8
        );
      } else {
        drawCoverImage(ctx, img, 0, 0, w, h, zoom, panSign * 0.15, 0, 0.88);
      }

      // Contrast scrim
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.fillRect(0, 0, w, h);

      // Oversized slam typography
      const word = STROBE_WORDS[idx % STROBE_WORDS.length];
      const fontSize = Math.round((isPortrait ? 132 : 178) * u);
      const glitch = beatLocal < 0.22 ? 1 - beatLocal / 0.22 : 0;

      ctx.save();
      ctx.font = `400 ${fontSize}px ${FONT_POSTER}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      drawChromaticText(
        ctx,
        word,
        w / 2,
        h / 2,
        idx % 4 === 3 ? accent : "#FFFFFF",
        accent,
        glitch
      );
      ctx.restore();

      // Beat impact micro-flash (first 55ms of cut)
      if (beatLocal < 0.1) {
        ctx.fillStyle =
          idx % 2 === 0
            ? `rgba(255,255,255,${(1 - beatLocal / 0.1) * 0.36})`
            : `rgba(225,29,46,${(1 - beatLocal / 0.1) * 0.22})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  // =========================================================================
  // ACT 03 (9.0 - 14.5s): MONSOON CONCRETE
  // =========================================================================
  else if (clamped < 14.5) {
    const local = clamped - 9.0;
    const p = local / 5.5;

    // Impact shake during first 0.35s
    const shakeAmt = local < 0.35 ? (1 - local / 0.35) * 18 * u : 0;
    const sx = Math.sin(local * 95) * shakeAmt;
    const sy = Math.cos(local * 115) * shakeAmt * 0.7;

    ctx.save();
    ctx.translate(sx, sy);
    drawCoverImage(
      ctx,
      images.heroCampaign,
      -20 * u,
      -20 * u,
      w + 40 * u,
      h + 40 * u,
      lerp(1.03, 1.16, p),
      0.22,
      lerp(0.08, -0.08, p),
      0.92
    );
    ctx.restore();

    // Editorial dark vignette gradient matching V12 flagship hero
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(0,0,0,0.46)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.18)");
    grad.addColorStop(1, "rgba(0,0,0,0.82)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Impact crimson flash
    if (local < 0.45) {
      const a = (1 - local / 0.45) * 0.48;
      ctx.fillStyle = accent;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    const padX = isPortrait ? 64 * u : 88 * u;
    const baseY = isPortrait ? h * 0.76 : h * 0.78;
    const reveal = easeOutExpo(clamp((local - 0.12) / 0.9, 0, 1));

    // Edition Eyebrow
    const sqSize = 11 * u;
    ctx.save();
    ctx.globalAlpha = reveal;
    ctx.fillStyle = accent;
    ctx.fillRect(padX, baseY - (isPortrait ? 198 : 170) * u, sqSize, sqSize);
    ctx.font = `500 ${Math.round(18 * u)}px ${FONT_MONO}`;
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.textAlign = "left";
    ctx.fillText(
      `${cfg.editionLabel} · CURATED LIMITED-EDITION RUNS · ZERO RESTOCKS`,
      padX + sqSize + 14 * u,
      baseY - (isPortrait ? 188 : 160) * u
    );
    ctx.restore();

    // Kinetic Masked Drop Title Reveal
    const titleSize = Math.round((isPortrait ? 116 : 138) * u);
    ctx.save();
    ctx.font = `400 ${titleSize}px ${FONT_POSTER}`;
    const lines = isPortrait
      ? wrapLines(ctx, cfg.dropTitle.toUpperCase(), w - padX * 2)
      : [cfg.dropTitle.toUpperCase()];

    for (let i = 0; i < lines.length; i += 1) {
      const lineY = baseY - (lines.length - 1 - i) * titleSize * 0.92;
      ctx.save();
      ctx.beginPath();
      ctx.rect(padX - 10, lineY - titleSize * 0.95, w - padX * 2 + 20, titleSize * 1.15);
      ctx.clip();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(lines[i], padX, lineY + (1 - reveal) * titleSize * 1.15);
      ctx.restore();
    }
    ctx.restore();

    // Subtitle
    const subAlpha = easeOutCubic(clamp((local - 0.48) / 0.7, 0, 1));
    ctx.save();
    ctx.globalAlpha = subAlpha;
    ctx.font = `400 ${Math.round((isPortrait ? 24 : 21) * u)}px ${FONT_SANS}`;
    ctx.fillStyle = "rgba(255,255,255,0.84)";
    ctx.textAlign = "left";
    const subLines = wrapLines(ctx, cfg.dropSubtitle, w - padX * 2).slice(0, 2);
    for (let i = 0; i < subLines.length; i += 1) {
      ctx.fillText(subLines[i], padX, baseY + (42 + i * 32) * u);
    }
    ctx.restore();
  }

  // =========================================================================
  // ACT 04 (14.5 - 20.0s): ONE OF ONE RUNWAY TRIPTYCH
  // =========================================================================
  else if (clamped < 20.0) {
    const local = clamped - 14.5;
    const p = local / 5.5;
    ctx.fillStyle = "#070709";
    ctx.fillRect(0, 0, w, h);

    const panels: {
      key: TrailerImageKey;
      tag: string;
      name: string;
      dir: number;
    }[] = [
      { key: "dropBomberStudio", tag: "01 / 01 · ONE OF ONE", name: "HEAVYWEIGHT STUDIO BOMBER", dir: -1 },
      { key: "bomber1of1", tag: "01 / 01 · ARCHIVAL", name: "HAND-FINISHED MONOLITH COAT", dir: 1 },
      { key: "chainStitchTee", tag: "SMALL BATCH · NUMBERED", name: "CHAIN-STITCH EDITORIAL TEE", dir: -1 },
    ];

    const topMargin = isPortrait ? 130 * u : 96 * u;
    const bottomMargin = isPortrait ? 160 * u : 115 * u;
    const areaW = w;
    const areaH = h - topMargin - bottomMargin;
    const gap = 3 * u;

    for (let i = 0; i < panels.length; i += 1) {
      const panel = panels[i];
      const slide = easeOutExpo(clamp((local - i * 0.14) / 0.85, 0, 1));
      const px = isPortrait ? 0 : (areaW / 3) * i;
      const py = isPortrait ? topMargin + (areaH / 3) * i : topMargin;
      const pw = isPortrait ? areaW : areaW / 3 - gap;
      const ph = isPortrait ? areaH / 3 - gap : areaH;

      const offsetX = isPortrait ? (1 - slide) * w * 0.35 * panel.dir : 0;
      const offsetY = isPortrait ? 0 : (1 - slide) * h * 0.35 * panel.dir;

      drawCoverImage(
        ctx,
        images[panel.key],
        px + offsetX,
        py + offsetY,
        pw,
        ph,
        lerp(1.04, 1.13, p),
        0,
        0,
        0.92
      );

      // Panel dark bottom label band
      const bandH = isPortrait ? 74 * u : 88 * u;
      const bandGrad = ctx.createLinearGradient(0, py + ph - bandH, 0, py + ph);
      bandGrad.addColorStop(0, "rgba(0,0,0,0)");
      bandGrad.addColorStop(1, "rgba(0,0,0,0.88)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(px + offsetX, py + offsetY + ph - bandH, pw, bandH);

      ctx.save();
      ctx.globalAlpha = slide;
      ctx.fillStyle = accent;
      ctx.font = `600 ${Math.round(14 * u)}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText(panel.tag, px + offsetX + 22 * u, py + offsetY + ph - 44 * u);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `600 ${Math.round(20 * u)}px ${FONT_SYNE}`;
      ctx.fillText(panel.name, px + offsetX + 22 * u, py + offsetY + ph - 18 * u);
      ctx.restore();
    }

    // Sweeping Crimson Scanline
    const scanProgress = clamp((local - 0.7) / 4.2, 0, 1);
    const scanX = lerp(0, w, scanProgress);
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18 * u;
    ctx.lineWidth = Math.max(2, 2.5 * u);
    ctx.beginPath();
    ctx.moveTo(scanX, topMargin);
    ctx.lineTo(scanX, topMargin + areaH);
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // ACT 05 (20.0 - 24.5s): THE VEIL
  // =========================================================================
  else if (clamped < 24.5) {
    const local = clamped - 20.0;
    const p = local / 4.5;

    ctx.fillStyle = "#050506";
    ctx.fillRect(0, 0, w, h);

    drawCoverImage(
      ctx,
      images.mysterySilhouette,
      0,
      0,
      w,
      h,
      lerp(1.02, 1.2, p),
      0,
      -0.06,
      0.86
    );

    // 9 Animated Architectural Shutter Slats
    const slats = 9;
    const slatH = h / slats;
    const openAmount = 0.28 + 0.24 * Math.sin(local * 1.9);
    ctx.fillStyle = "#050506";
    for (let s = 0; s < slats; s += 1) {
      const closeH = slatH * (1 - openAmount);
      ctx.fillRect(0, s * slatH, w, closeH);
    }

    // Vignette
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, w, h);

    // Rotating Crimson Crosshair Reticle
    const rx = w / 2;
    const ry = h * 0.44;
    const radius = (isPortrait ? 145 : 155) * u;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(local * 0.45);
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.5, 2 * u);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let a = 0; a < 4; a += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(radius - 16 * u, 0);
      ctx.lineTo(radius + 22 * u, 0);
      ctx.stroke();
    }
    ctx.restore();

    const textReveal = easeOutExpo(clamp((local - 0.2) / 0.8, 0, 1));
    ctx.save();
    ctx.globalAlpha = textReveal;
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `400 ${Math.round((isPortrait ? 82 : 108) * u)}px ${FONT_POSTER}`;
    ctx.fillText("VEILED SILHOUETTES", w / 2, h * 0.72);

    ctx.fillStyle = accent;
    ctx.font = `600 ${Math.round((isPortrait ? 18 : 20) * u)}px ${FONT_MONO}`;
    ctx.fillText("ACCOUNT-BASED ACCESS · ZERO ACCESS CODES", w / 2, h * 0.79);

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `400 ${Math.round((isPortrait ? 17 : 18) * u)}px ${FONT_SANS}`;
    ctx.fillText(
      "ADMITTED ACCOUNTS UNLOCK FULL LOOKS & NUMBERED ALLOCATION AT DROP WINDOW",
      w / 2,
      h * 0.84
    );
    ctx.restore();

    // Bright Gallery White Snap Transition
    if (local > 4.24) {
      const snap = smoothstep(4.24, 4.5, local);
      ctx.fillStyle = `rgba(255,255,255,${snap})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // =========================================================================
  // ACT 06 (24.5 - 29.5s): KNITX CORE — PURE GALLERY WHITE SNAP
  // =========================================================================
  else if (clamped < 29.5) {
    const local = clamped - 24.5;
    const p = local / 5.0;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Subtle gallery pedestal border
    const padX = isPortrait ? 52 * u : 72 * u;
    const topY = isPortrait ? 120 * u : 92 * u;
    const coreSlide = easeOutExpo(clamp(local / 0.85, 0, 1));

    const cards: { key: TrailerImageKey; label: string }[] = [
      { key: "coreCampaignDuo", label: "HEAVYWEIGHT ESSENTIALS" },
      { key: "coreColorwaysStack", label: "6 MINERAL COLORWAYS" },
      { key: "coreHoodieSlate", label: "SUBTLE SIGNATURE BRANDING" },
    ];

    if (isPortrait) {
      const gridH = h * 0.44;
      const cardW = (w - padX * 2 - 20 * u) / 2;
      // Big left card + two stacked right cards
      drawCoverImage(
        ctx,
        images[cards[0].key],
        padX,
        topY + (1 - coreSlide) * 40 * u,
        cardW,
        gridH,
        lerp(1.0, 1.08, p)
      );
      drawCoverImage(
        ctx,
        images[cards[1].key],
        padX + cardW + 20 * u,
        topY + (1 - coreSlide) * 60 * u,
        cardW,
        (gridH - 18 * u) / 2,
        lerp(1.03, 1.1, p)
      );
      drawCoverImage(
        ctx,
        images[cards[2].key],
        padX + cardW + 20 * u,
        topY + (gridH - 18 * u) / 2 + 18 * u + (1 - coreSlide) * 70 * u,
        cardW,
        (gridH - 18 * u) / 2,
        lerp(1.02, 1.09, p)
      );
    } else {
      const gap = 22 * u;
      const cardW = (w - padX * 2 - gap * 2) / 3;
      const cardH = h * 0.46;
      for (let i = 0; i < cards.length; i += 1) {
        const x = padX + i * (cardW + gap);
        const y = topY + (1 - coreSlide) * (35 + i * 25) * u;
        ctx.fillStyle = "#F4F4F5";
        ctx.fillRect(x, y, cardW, cardH);
        drawCoverImage(
          ctx,
          images[cards[i].key],
          x,
          y,
          cardW,
          cardH,
          lerp(1.0, 1.08, p)
        );
        ctx.strokeStyle = "rgba(0,0,0,0.08)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cardW, cardH);
      }
    }

    // Swatch Strip
    const swatchTop = isPortrait ? h * 0.62 : h * 0.61;
    const swatchGap = 10 * u;
    const swatchCount = CORE_SWATCHES.length;
    const swatchW = (w - padX * 2 - swatchGap * (swatchCount - 1)) / swatchCount;
    const swatchH = 26 * u;

    for (let i = 0; i < swatchCount; i += 1) {
      const swProgress = easeOutExpo(clamp((local - 0.3 - i * 0.08) / 0.55, 0, 1));
      const sx = padX + i * (swatchW + swatchGap);
      ctx.fillStyle = CORE_SWATCHES[i].hex;
      ctx.fillRect(sx, swatchTop, swatchW * swProgress, swatchH);
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.strokeRect(sx, swatchTop, swatchW * swProgress, swatchH);
    }

    // Core Typography
    const titleTop = swatchTop + 72 * u;
    ctx.save();
    ctx.globalAlpha = coreSlide;
    ctx.fillStyle = "#000000";
    ctx.textAlign = "left";
    ctx.font = `800 ${Math.round((isPortrait ? 70 : 84) * u)}px ${FONT_SYNE}`;
    ctx.fillText(cfg.coreTitle.toUpperCase(), padX, titleTop);

    ctx.fillStyle = "#52525B";
    ctx.font = `500 ${Math.round((isPortrait ? 19 : 20) * u)}px ${FONT_MONO}`;
    ctx.fillText(
      `SUBTLE SIGNATURE ${brand} BRANDING · OPENS +${cfg.coreLaunchOffsetDays} DAYS POST-DROP`,
      padX,
      titleTop + 44 * u
    );
    ctx.restore();
  }

  // =========================================================================
  // ACT 07 (29.5 - 32.8s): THE ATELIER
  // =========================================================================
  else if (clamped < 32.8) {
    const local = clamped - 29.5;
    const p = local / 3.3;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    drawCoverImage(
      ctx,
      images.atelierSunlit,
      0,
      0,
      w,
      h,
      lerp(1.03, 1.14, p),
      lerp(-0.18, 0.18, p),
      0,
      0.96
    );

    // Architectural translucent white band
    const bandH = isPortrait ? h * 0.28 : h * 0.34;
    const bandY = (h - bandH) / 2;
    ctx.fillStyle = "rgba(255,255,255,0.90)";
    ctx.fillRect(0, bandY, w, bandH);
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    ctx.fillRect(0, bandY, w, 1.5);
    ctx.fillRect(0, bandY + bandH, w, 1.5);

    const rev = easeOutExpo(clamp((local - 0.1) / 0.65, 0, 1));
    ctx.save();
    ctx.globalAlpha = rev;
    ctx.textAlign = "center";
    ctx.fillStyle = "#000000";
    ctx.font = `400 ${Math.round((isPortrait ? 66 : 92) * u)}px ${FONT_POSTER}`;
    ctx.fillText(
      "ONE SAMPLE SHOT. CUT ONLY WHEN CLAIMED.",
      w / 2,
      h / 2 - 12 * u
    );

    ctx.fillStyle = accent;
    ctx.font = `600 ${Math.round((isPortrait ? 17 : 19) * u)}px ${FONT_MONO}`;
    ctx.fillText(
      "VOTE NEXT DROP · SUBMIT YOUR DESIGN · CREDITED BY NAME",
      w / 2,
      h / 2 + 48 * u
    );
    ctx.restore();

    // Double Obsidian Shutter Slam Closing Transition (32.45 - 32.8s)
    if (local > 2.92) {
      const slamT = (local - 2.92) / 0.38;
      const shut = slamT < 0.55 ? easeOutExpo(slamT / 0.55) : 1 - easeOutCubic((slamT - 0.55) / 0.45);
      const shutterH = (h / 2) * shut;
      ctx.fillStyle = "#050506";
      ctx.fillRect(0, 0, w, shutterH);
      ctx.fillRect(0, h - shutterH, w, shutterH);
    }
  }

  // =========================================================================
  // ACT 08 (32.8 - 36.0s): MONUMENTAL FINALE
  // =========================================================================
  else {
    const local = clamped - 32.8;
    const rev = easeOutExpo(clamp(local / 0.9, 0, 1));

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Monumental Wordmark Lockup
    const sq = 16 * u;
    const pulse = 1 + 0.18 * Math.sin(local * 6);
    ctx.fillStyle = accent;
    ctx.fillRect(
      w / 2 - (sq * pulse) / 2,
      h / 2 - (isPortrait ? 148 : 132) * u,
      sq * pulse,
      sq * pulse
    );

    ctx.save();
    ctx.globalAlpha = rev;
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const wordSize = Math.round((isPortrait ? 154 : 210) * u * lerp(0.88, 1, rev));
    ctx.font = `800 ${wordSize}px ${FONT_SYNE}`;
    ctx.fillText(brand, w / 2, h / 2 - 12 * u);

    // Hairline divider
    const ruleW = (isPortrait ? 520 : 620) * u * rev;
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.fillRect(w / 2 - ruleW / 2, h / 2 + 86 * u, ruleW, 1.5);

    ctx.fillStyle = "#000000";
    ctx.font = `600 ${Math.round((isPortrait ? 20 : 21) * u)}px ${FONT_MONO}`;
    ctx.fillText(
      `${cfg.editionLabel} · ${cfg.dropTitle.toUpperCase()}`,
      w / 2,
      h / 2 + 128 * u
    );

    ctx.fillStyle = "#666666";
    ctx.font = `500 ${Math.round((isPortrait ? 16 : 16) * u)}px ${FONT_MONO}`;
    ctx.fillText("JOIN THE WAITLIST · LIMITED-EDITION STREETWEAR", w / 2, h / 2 + 166 * u);
    ctx.restore();
  }

  // =========================================================================
  // SUBTLE FILM GRAIN + CINEMA HUD OVERLAY
  // =========================================================================
  const isLightHud = act.theme === "light";
  drawFilmGrain(ctx, w, h, clamped, isLightHud);

  // Subtle letterbox bars on 16:9 cinema master
  if (!isPortrait) {
    const barH = 26 * u;
    ctx.fillStyle = isLightHud ? "rgba(0,0,0,0.04)" : "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
  }

  const hudPadX = isPortrait ? 38 * u : 46 * u;
  const hudTopY = isPortrait ? 50 * u : 58 * u;
  const hudBottomY = h - (isPortrait ? 44 * u : 50 * u);
  const hudInk = isLightHud ? "#000000" : "#FFFFFF";
  const hudMuted = isLightHud ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.62)";

  ctx.save();
  ctx.font = `600 ${Math.round(14 * u)}px ${FONT_MONO}`;
  ctx.textBaseline = "middle";

  // Top-left brand marker
  ctx.fillStyle = accent;
  ctx.fillRect(hudPadX, hudTopY - 4 * u, 8 * u, 8 * u);
  ctx.fillStyle = hudInk;
  ctx.textAlign = "left";
  ctx.fillText(`${brand} · CAMPAIGN FILM 01`, hudPadX + 16 * u, hudTopY);

  // Top-right 24fps timecode
  ctx.textAlign = "right";
  ctx.fillStyle = hudMuted;
  ctx.fillText(`REC ● ${formatTimecode(clamped)} · 24FPS`, w - hudPadX, hudTopY);

  // Bottom-left act label
  ctx.textAlign = "left";
  ctx.fillStyle = hudMuted;
  ctx.fillText(`ACT ${act.index} / 08 · ${act.title}`, hudPadX, hudBottomY);

  // Bottom-right progress hairline
  const barW = (isPortrait ? 190 : 250) * u;
  const barX = w - hudPadX - barW;
  const barY = hudBottomY - 2 * u;
  ctx.fillStyle = isLightHud ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.18)";
  ctx.fillRect(barX, barY, barW, 4 * u);
  ctx.fillStyle = accent;
  ctx.fillRect(barX, barY, barW * (clamped / TRAILER_DURATION), 4 * u);
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// PROCEDURAL WEB AUDIO API INDUSTRIAL COUTURE SOUNDTRACK ENGINE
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
  private timelineAnchorSec = 0;
  private audioClockAnchorSec = 0;
  private lastScheduledStep = -1;

  private readonly stepDuration = 60 / 124 / 4; // 124 BPM 16th-note (~0.12096s)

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
    master.gain.value = this.isMuted ? 0 : 0.72;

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

    // Generate 1s white noise buffer for hats / shutters / impacts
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

  public start(currentTimelineSec: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    this.timelineAnchorSec = clamp(currentTimelineSec, 0, TRAILER_DURATION);
    this.audioClockAnchorSec = ctx.currentTime;
    this.lastScheduledStep = Math.floor(
      this.timelineAnchorSec / this.stepDuration
    ) - 1;
    this.isPlaying = true;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
    this.timerId = window.setInterval(() => this.schedulerTick(), 30);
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
    const ctx = this.ctx;
    if (!ctx) {
      this.timelineAnchorSec = newTimelineSec;
      return;
    }
    this.timelineAnchorSec = clamp(newTimelineSec, 0, TRAILER_DURATION);
    this.audioClockAnchorSec = ctx.currentTime;
    this.lastScheduledStep = Math.floor(
      this.timelineAnchorSec / this.stepDuration
    ) - 1;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.72,
        this.ctx.currentTime,
        0.025
      );
    }
  }

  public getExportAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    if (!this.exportDest) return null;
    const tracks = this.exportDest.stream.getAudioTracks();
    return tracks.length > 0 ? tracks[0] : null;
  }

  public getFrequencyBars(count: number): number[] {
    if (!this.analyser || !this.frequencyData || !this.isPlaying) {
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

  private schedulerTick(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const elapsed = this.ctx.currentTime - this.audioClockAnchorSec;
    const currentTimeline = this.timelineAnchorSec + elapsed;
    const lookaheadTimeline = Math.min(TRAILER_DURATION, currentTimeline + 0.14);

    const maxStep = Math.floor(lookaheadTimeline / this.stepDuration);
    while (this.lastScheduledStep < maxStep) {
      this.lastScheduledStep += 1;
      const step = this.lastScheduledStep;
      const stepTimelineSec = step * this.stepDuration;
      if (stepTimelineSec < 0 || stepTimelineSec >= TRAILER_DURATION) continue;

      const scheduleAtAudioSec =
        this.audioClockAnchorSec + (stepTimelineSec - this.timelineAnchorSec);
      if (scheduleAtAudioSec >= this.ctx.currentTime - 0.03) {
        this.triggerStep(
          step,
          stepTimelineSec,
          Math.max(this.ctx.currentTime, scheduleAtAudioSec)
        );
      }
    }
  }

  private triggerStep(step: number, timelineSec: number, when: number): void {
    const isBeat = step % 4 === 0;
    const isOffbeat = step % 4 === 2;

    // Tension blackout silence at end of Act 02
    if (timelineSec >= 8.72 && timelineSec < 9.0) {
      return;
    }

    // Act 01 (0.0 - 4.2s): Deep sub pulse + mechanical loom click
    if (timelineSec < 4.2) {
      if (step % 8 === 0) {
        this.playBassTone(46, 0.42, 0.36, "sine", when);
      }
      if (step % 2 === 0) {
        this.playNoiseTick(when, 0.025, 2200, 0.07);
      }
      return;
    }

    // Act 02 (4.2 - 9.0s): Brutalist 124 BPM runway strobe
    if (timelineSec < 9.0) {
      if (isBeat) {
        this.playKick(when, 0.65);
        const notes = [55, 55, 65.4, 49];
        this.playBassTone(
          notes[Math.floor(step / 4) % notes.length],
          0.24,
          0.32,
          "sawtooth",
          when
        );
      }
      if (isOffbeat) {
        this.playNoiseTick(when, 0.05, 6500, 0.14);
      }
      return;
    }

    // Act 03 (9.0 - 14.5s): MONSOON CONCRETE impact + heavy groove
    if (timelineSec < 14.5) {
      if (Math.abs(timelineSec - 9.0) < this.stepDuration * 1.1) {
        this.playImpactBoom(when);
      }
      if (step % 8 === 0 || step % 16 === 6) {
        this.playKick(when, 0.6);
      }
      if (isOffbeat) {
        this.playNoiseTick(when, 0.04, 5200, 0.1);
      }
      if (step % 16 === 0) {
        this.playPadChord([110, 130.8, 164.8, 196], 1.7, 0.11, when);
      }
      return;
    }

    // Act 04 (14.5 - 20.0s): ONE OF ONE syncopated industrial groove
    if (timelineSec < 20.0) {
      if (isBeat) this.playKick(when, 0.54);
      if (step % 4 === 1 || step % 4 === 3) {
        this.playNoiseTick(when, 0.03, 7200, 0.09);
      }
      if (step % 8 === 0) {
        this.playBassTone(step % 16 === 0 ? 55 : 49, 0.45, 0.28, "sawtooth", when);
      }
      return;
    }

    // Act 05 (20.0 - 24.5s): THE VEIL suspense & shutter clicks
    if (timelineSec < 24.5) {
      if (step % 8 === 0) {
        this.playBassTone(43.65, 0.6, 0.34, "sine", when);
      }
      if (step % 4 === 2) {
        this.playNoiseTick(when, 0.035, 3200, 0.12);
      }
      if (timelineSec > 23.8 && step % 2 === 0) {
        this.playNoiseTick(when, 0.04, 4800, 0.16);
      }
      return;
    }

    // Act 06 (24.5 - 29.5s): KNITX CORE gallery white snap + warm chords
    if (timelineSec < 29.5) {
      if (step % 16 === 0) {
        this.playPadChord([220, 277.18, 329.63, 415.3], 1.85, 0.15, when);
      } else if (step % 16 === 8) {
        this.playPadChord([196, 246.94, 293.66, 369.99], 1.6, 0.13, when);
      }
      if (isBeat) this.playKick(when, 0.4);
      if (isOffbeat) this.playNoiseTick(when, 0.03, 8200, 0.07);
      return;
    }

    // Act 07 (29.5 - 32.8s): THE ATELIER
    if (timelineSec < 32.8) {
      if (isBeat) this.playKick(when, 0.44);
      if (step % 2 === 0) this.playNoiseTick(when, 0.025, 5800, 0.08);
      if (Math.abs(timelineSec - 32.45) < this.stepDuration) {
        this.playImpactBoom(when);
      }
      return;
    }

    // Act 08 (32.8 - 36.0s): MONUMENTAL FINALE resonant resolve
    if (step % 16 === 0 || Math.abs(timelineSec - 32.85) < this.stepDuration * 1.1) {
      this.playPadChord([220, 277.18, 329.63, 440], 2.7, 0.16, when);
      this.playBassTone(55, 2.2, 0.25, "sine", when);
    }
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

  private playImpactBoom(when: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(98, when);
    osc.frequency.exponentialRampToValueAtTime(28, when + 0.65);

    gain.gain.setValueAtTime(0.75, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.9);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + 0.95);
    this.playNoiseTick(when, 0.18, 1100, 0.22);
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
