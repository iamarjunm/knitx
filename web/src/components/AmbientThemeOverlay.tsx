"use client";

import React, { useEffect, useRef, useState } from "react";

export type CanvasAmbientEffect =
  | "none"
  | "snow"
  | "sparkles"
  | "holi_powder"
  | "rain"
  | "embers"
  | "confetti";

interface AmbientThemeOverlayProps {
  effect: CanvasAmbientEffect | string;
  intensity: "subtle" | "medium" | "festive";
  accentColor?: string;
  particleSpeed?: number;
  particleOpacity?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  color: string;
}

const HOLI_HEX = ["#E11D74", "#EAB308", "#0EA5E9", "#10B981", "#A855F7"];
const CONFETTI_HEX = ["#E11D2E", "#F59E0B", "#10B981", "#3B82F6", "#EC4899", "#F8FAFC"];
const EMBER_HEX = ["#FF6B00", "#FF9E00", "#FFD166", "#E11D2E"];

function particleCountFor(
  effect: string,
  intensity: "subtle" | "medium" | "festive"
): number {
  const scale = intensity === "festive" ? 1 : intensity === "medium" ? 0.65 : 0.38;
  const base =
    effect === "rain"
      ? 110
      : effect === "snow"
        ? 85
        : effect === "confetti"
          ? 70
          : effect === "embers"
            ? 65
            : effect === "sparkles"
              ? 55
              : effect === "holi_powder"
                ? 22
                : 0;
  return Math.max(4, Math.round(base * scale));
}

function createParticle(
  effect: string,
  w: number,
  h: number,
  accent: string,
  idx: number,
  randomY: boolean
): Particle {
  const x = Math.random() * w;
  const y = randomY
    ? Math.random() * h
    : effect === "embers"
      ? h + 15
      : -15;

  switch (effect) {
    case "snow":
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 26,
        vy: 34 + Math.random() * 52,
        size: 1.8 + Math.random() * 3.6,
        alpha: 0.4 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        rotation: 0,
        rotSpeed: 0,
        color: "#FFFFFF",
      };
    case "rain":
      return {
        x,
        y,
        vx: -95 - Math.random() * 40,
        vy: 540 + Math.random() * 260,
        size: 12 + Math.random() * 14,
        alpha: 0.22 + Math.random() * 0.3,
        phase: 0,
        rotation: 0,
        rotSpeed: 0,
        color: accent || "#38BDF8",
      };
    case "embers":
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 32,
        vy: -(42 + Math.random() * 68),
        size: 2 + Math.random() * 3.5,
        alpha: 0.45 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        rotation: 0,
        rotSpeed: 0,
        color: EMBER_HEX[idx % EMBER_HEX.length],
      };
    case "confetti":
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 65,
        vy: 65 + Math.random() * 85,
        size: 5 + Math.random() * 5,
        alpha: 0.72 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 5,
        color: CONFETTI_HEX[idx % CONFETTI_HEX.length],
      };
    case "holi_powder":
      return {
        x,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 16,
        size: 55 + Math.random() * 80,
        alpha: 0.1 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        rotation: 0,
        rotSpeed: 0,
        color: HOLI_HEX[idx % HOLI_HEX.length],
      };
    case "sparkles":
    default:
      return {
        x,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        size: 2.5 + Math.random() * 4,
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        rotation: 0,
        rotSpeed: 0.8 + Math.random() * 1.4,
        color: accent || "#D4AF37",
      };
  }
}

export default function AmbientThemeOverlay({
  effect,
  intensity,
  accentColor = "#111113",
  particleSpeed = 1.0,
  particleOpacity = 0.75,
}: AmbientThemeOverlayProps) {
  const safeSpeed = Math.min(2.2, Math.max(0.4, Number.isFinite(particleSpeed) ? particleSpeed : 1.0));
  const safeOpacity = Math.min(1.0, Math.max(0.15, Number.isFinite(particleOpacity) ? particleOpacity : 0.75));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = () => setReducedMotion(mq.matches);
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    }
  }, []);

  useEffect(() => {
    if (!mounted || effect === "none") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = particleCountFor(effect, intensity);
    const particles: Particle[] = Array.from({ length: count }, (_, idx) =>
      createParticle(effect, width, height, accentColor, idx, true)
    );

    const drawFrame = (dt: number, elapsed: number) => {
      ctx.clearRect(0, 0, width, height);
      const speedDt = dt * safeSpeed;
      const speedElapsed = elapsed * safeSpeed;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.vx * speedDt + Math.sin(speedElapsed * 1.3 + p.phase) * (effect === "snow" ? 16 * speedDt : 4 * speedDt);
          p.y += p.vy * speedDt;
          p.rotation += p.rotSpeed * speedDt;

          if (effect === "embers" && p.y < -20) {
            particles[i] = createParticle(effect, width, height, accentColor, i, false);
          } else if (
            (effect === "snow" || effect === "rain" || effect === "confetti") &&
            (p.y > height + 24 || p.x < -40 || p.x > width + 40)
          ) {
            particles[i] = createParticle(effect, width, height, accentColor, i, false);
          } else if (effect === "holi_powder" || effect === "sparkles") {
            if (p.x < -p.size) p.x = width + p.size;
            if (p.x > width + p.size) p.x = -p.size;
            if (p.y < -p.size) p.y = height + p.size;
            if (p.y > height + p.size) p.y = -p.size;
          }
        }

        ctx.save();
        const opScale = safeOpacity / 0.75;
        if (effect === "rain") {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = Math.min(1, p.alpha * opScale);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + p.size);
          ctx.stroke();
        } else if (effect === "holi_powder") {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = Math.min(1, p.alpha * opScale);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === "sparkles") {
          const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(speedElapsed * 3.1 + p.phase));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.min(1, p.alpha * pulse * opScale);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.3, -p.size * 0.3);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.3, p.size * 0.3);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.3, p.size * 0.3);
          ctx.lineTo(-p.size, 0);
          ctx.lineTo(-p.size * 0.3, -p.size * 0.3);
          ctx.closePath();
          ctx.fill();
        } else if (effect === "confetti") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.min(1, p.alpha * opScale);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        } else if (effect === "embers") {
          ctx.globalAlpha = Math.min(1, p.alpha * (0.65 + 0.35 * Math.sin(speedElapsed * 5 + p.phase)) * opScale);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // snow
          ctx.globalAlpha = Math.min(1, p.alpha * opScale);
          ctx.fillStyle = p.color;
          ctx.shadowColor = "rgba(0,0,0,0.18)";
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    if (reducedMotion) {
      drawFrame(0, 0);
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    let rafId = 0;
    let lastNow = performance.now();
    const startNow = lastNow;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      drawFrame(dt, (now - startNow) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [mounted, effect, intensity, accentColor, reducedMotion, safeSpeed, safeOpacity]);

  if (!mounted || effect === "none") {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
