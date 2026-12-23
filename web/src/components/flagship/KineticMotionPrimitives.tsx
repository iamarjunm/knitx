"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const KINETIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ============================================================================
// 1. MAGNETIC BUTTON (Spring Cursor Attraction + Smooth Curtain Hover Sweep)
// ============================================================================
export interface MagneticButtonProps {
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?:
    | "dark"
    | "light"
    | "champagne"
    | "outline-dark"
    | "outline-light"
    | "ghost";
  size?: "sm" | "md" | "lg";
  cursorLabel?: string;
  className?: string;
  children: React.ReactNode;
  id?: string;
  ariaLabel?: string;
  strength?: number;
}

export function MagneticButton({
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "dark",
  size = "md",
  cursorLabel,
  className,
  children,
  id,
  ariaLabel,
  strength = 0.22,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.3 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.3 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const clamp = (val: number, max: number) =>
      Math.max(-max, Math.min(max, val));
    rawX.set(clamp(dx * strength, 10));
    rawY.set(clamp(dy * strength, 7));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const sizeClasses =
    size === "sm"
      ? "h-10 px-5 text-[10px] tracking-[0.18em]"
      : size === "lg"
        ? "h-13 px-8 text-[11px] tracking-[0.2em]"
        : "h-12 px-6 text-[10.5px] tracking-[0.18em]";

  const variantClasses: Record<
    NonNullable<MagneticButtonProps["variant"]>,
    { base: string; curtain: string; hoverText: string }
  > = {
    dark: {
      base: "bg-[#0A0A0A] text-[#FFFFFF] border border-[#0A0A0A]",
      curtain: "bg-[#242428]",
      hoverText: "group-hover/mag:text-[#FFFFFF]",
    },
    light: {
      base: "bg-[#FFFFFF] text-[#0A0A0A] border border-white/80",
      curtain: "bg-[#0A0A0A]",
      hoverText: "group-hover/mag:text-[#FFFFFF]",
    },
    champagne: {
      base: "bg-[#C9A96E] text-[#09090B] border border-[#C9A96E]",
      curtain: "bg-[#F5F0E8]",
      hoverText: "group-hover/mag:text-[#09090B]",
    },
    "outline-dark": {
      base: "bg-transparent text-[#0A0A0A] border border-black/25 hover:border-black",
      curtain: "bg-[#0A0A0A]",
      hoverText: "group-hover/mag:text-[#FFFFFF]",
    },
    "outline-light": {
      base: "bg-white/10 text-[#FFFFFF] border border-white/35 backdrop-blur-md hover:border-white",
      curtain: "bg-[#FFFFFF]",
      hoverText: "group-hover/mag:text-[#0A0A0A]",
    },
    ghost: {
      base: "bg-transparent text-current border border-transparent",
      curtain: "bg-black/5",
      hoverText: "",
    },
  };

  const v = variantClasses[variant];
  const sharedInner = cn(
    "group/mag relative inline-flex items-center justify-center gap-2.5 overflow-hidden font-mono font-semibold uppercase transition-colors duration-300",
    sizeClasses,
    v.base,
    disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
    className
  );

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 translate-y-[102%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/mag:translate-y-0",
          v.curtain
        )}
      />
      <span
        className={cn(
          "relative z-10 inline-flex items-center justify-center gap-2.5 transition-colors duration-300",
          v.hoverText
        )}
      >
        {children}
      </span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block will-change-transform"
      data-cursor={cursorLabel}
    >
      {href ? (
        <Link
          id={id}
          href={href}
          aria-label={ariaLabel}
          onClick={onClick}
          className={sharedInner}
        >
          {innerContent}
        </Link>
      ) : (
        <button
          id={id}
          type={type}
          disabled={disabled}
          aria-label={ariaLabel}
          onClick={onClick}
          suppressHydrationWarning
          className={sharedInner}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}

// ============================================================================
// 2. KINETIC MASK REVEAL (Editorial Slit-Mask Typography Reveal)
// ============================================================================
export function KineticMaskReveal({
  children,
  delay = 0,
  duration = 0.72,
  className,
  immediate = false,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  immediate?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(wrapperRef, { once: true, amount: "some" });
  const [fallbackVisible, setFallbackVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || prefersReduced || fallbackVisible) return;
    const el = wrapperRef.current;
    if (!el || typeof window === "undefined") return;
    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05 && rect.bottom > -20) {
        setFallbackVisible(true);
      }
    };
    const raf = window.requestAnimationFrame(checkVisible);
    window.addEventListener("scroll", checkVisible, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", checkVisible);
    };
  }, [immediate, prefersReduced, fallbackVisible]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const revealed = immediate || isInView || fallbackVisible;

  return (
    <div ref={wrapperRef} className={cn("overflow-hidden pt-1 pb-2.5", className)}>
      <motion.div
        initial={immediate ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0.01 }}
        animate={
          revealed
            ? { y: "0%", opacity: 1 }
            : { y: "100%", opacity: 0.01 }
        }
        transition={{ duration, delay, ease: KINETIC_EASE }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

// ============================================================================
// 3. SCROLL PARALLAX PLATE (60fps GPU Depth Shift + Subtle Optical Zoom)
// ============================================================================
export function ScrollParallaxPlate({
  children,
  className,
  innerClassName,
  offsetY = ["-7%", "7%"],
  scaleRange = [1.14, 1.02],
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  offsetY?: [string, string];
  scaleRange?: [number, number];
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], offsetY);
  const scale = useTransform(scrollYProgress, [0, 1], scaleRange);

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.div
        style={prefersReduced ? undefined : { y, scale }}
        className={cn(
          "h-full w-full will-change-transform",
          innerClassName
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ============================================================================
// 4. KINETIC TILT CARD (Subtle 3D Spring Tilt ±5deg + Live Specular Sheen)
// ============================================================================
export function KineticTiltCard({
  children,
  className,
  maxTilt = 5,
  sheenOpacity = 0.16,
  dataCursor,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  sheenOpacity?: number;
  dataCursor?: string;
  id?: string;
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);
  const sheenVis = useMotionValue(0);

  const springRotX = useSpring(rotX, { stiffness: 220, damping: 24, mass: 0.4 });
  const springRotY = useSpring(rotY, { stiffness: 220, damping: 24, mass: 0.4 });
  const springSheenOpacity = useSpring(sheenVis, {
    stiffness: 200,
    damping: 26,
  });

  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,${sheenOpacity}), transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotY.set((px - 0.5) * 2 * maxTilt);
    rotX.set((0.5 - py) * 2 * maxTilt);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
    sheenVis.set(1);
  };

  const handleLeave = () => {
    rotX.set(0);
    rotY.set(0);
    sheenVis.set(0);
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor={dataCursor}
      style={{ perspective: 1100 }}
      className={cn("relative", className)}
    >
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX: springRotX,
                rotateY: springRotY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative h-full w-full will-change-transform"
      >
        {children}
        {!prefersReduced ? (
          <motion.div
            aria-hidden="true"
            style={{
              background: sheenBg,
              opacity: springSheenOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-20 transition-opacity"
          />
        ) : null}
      </motion.div>
    </div>
  );
}

// ============================================================================
// 5. SCROLL PROGRESS RAIL (Top 2px Edge Hairline + Desktop Chapter Rail)
// ============================================================================
export function ScrollProgressRail({
  accentColor = "#C9A96E",
  showChapterRail = true,
}: {
  accentColor?: string;
  showChapterRail?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    restDelta: 0.001,
  });

  const [chapters, setChapters] = useState<
    Array<{ id: string; num: string; label: string }>
  >([]);
  const [activeChapterId, setActiveChapterId] = useState<string>("");

  const scanChapters = useCallback(() => {
    if (typeof document === "undefined") return;
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-kx-chapter]")
    );
    if (nodes.length < 2) {
      setChapters([]);
      return;
    }
    const parsed = nodes.slice(0, 6).map((el, idx) => ({
      id: el.id || `kx-chapter-${idx + 1}`,
      num: el.dataset.kxChapter || `0${idx + 1}`,
      label: el.dataset.kxChapterLabel || `Act 0${idx + 1}`,
    }));
    setChapters(parsed);
    setActiveChapterId((prev) => prev || parsed[0]?.id || "");
  }, []);

  useEffect(() => {
    if (!showChapterRail) return;
    const raf = window.requestAnimationFrame(scanChapters);
    const timer = window.setTimeout(scanChapters, 500);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [showChapterRail, scanChapters]);

  useEffect(() => {
    if (!showChapterRail || chapters.length < 2) return;
    const handleScroll = () => {
      const mid = window.innerHeight * 0.42;
      let current = chapters[0]?.id || "";
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = ch.id;
        }
      }
      setActiveChapterId(current);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showChapterRail, chapters]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{
          scaleX: prefersReduced ? scrollYProgress : scaleX,
          backgroundColor: accentColor,
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left will-change-transform"
      />

      {showChapterRail && chapters.length >= 2 ? (
        <aside
          aria-label="Page chapters"
          className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
        >
          {chapters.map((ch) => {
            const isActive = activeChapterId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  const target = document.getElementById(ch.id);
                  if (target) {
                    target.scrollIntoView({
                      behavior: prefersReduced ? "auto" : "smooth",
                      block: "start",
                    });
                  }
                }}
                title={ch.label}
                aria-label={`Scroll to ${ch.label}`}
                className="group flex cursor-pointer items-center gap-2 py-0.5"
              >
                <span
                  className={cn(
                    "font-mono text-[9px] font-semibold uppercase tracking-[0.18em] transition-all duration-300",
                    isActive
                      ? "translate-x-0 opacity-100 text-[#0A0A0A] mix-blend-difference invert"
                      : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-75 text-[#666666]"
                  )}
                >
                  {ch.num}
                </span>
                <span
                  className={cn(
                    "block rounded-full transition-all duration-300",
                    isActive
                      ? "h-5 w-[3px]"
                      : "h-1.5 w-1.5 bg-neutral-400/70 group-hover:bg-neutral-800"
                  )}
                  style={isActive ? { backgroundColor: accentColor } : undefined}
                />
              </button>
            );
          })}
        </aside>
      ) : null}
    </>
  );
}

// ============================================================================
// 6. CUSTOM ATELIER CURSOR (Desktop Fine-Pointer Ring Morphing on [data-cursor])
// ============================================================================
export function CustomAtelierCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>("");

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const springX = useSpring(mouseX, { stiffness: 460, damping: 34, mass: 0.35 });
  const springY = useSpring(mouseY, { stiffness: 460, damping: 34, mass: 0.35 });

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    const mq = window.matchMedia("(pointer: fine)");
    if (!mq.matches) return;
    setEnabled(true);

    const resolveLabelAt = (target: Element | null) => {
      const cursorHost = target?.closest?.("[data-cursor]") as HTMLElement | null;
      return cursorHost?.dataset?.cursor?.trim() || "";
    };

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      setVisible(true);
      setLabel(resolveLabelAt(e.target as Element | null));
    };

    const handleScroll = () => {
      const pos = lastPosRef.current;
      if (!pos) {
        setLabel("");
        return;
      }
      const el = document.elementFromPoint(pos.x, pos.y);
      setLabel(resolveLabelAt(el));
    };

    const handleLeave = () => {
      setVisible(false);
      setLabel("");
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [prefersReduced, mouseX, mouseY]);

  if (!enabled || prefersReduced) return null;

  const hasLabel = label.length > 0;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: springX,
        y: springY,
      }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.7,
      }}
      transition={{ duration: 0.18 }}
      className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <motion.div
        animate={{
          width: hasLabel ? Math.max(66, label.length * 8 + 26) : 16,
          height: hasLabel ? 28 : 16,
          borderRadius: 999,
        }}
        transition={{ duration: 0.24, ease: KINETIC_EASE }}
        className={cn(
          "flex items-center justify-center border transition-colors duration-200",
          hasLabel
            ? "border-[#C9A96E]/60 bg-[#0A0A0B]/92 px-3 text-[#F5F0E8] shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-md"
            : "border-neutral-500/45 bg-transparent"
        )}
      >
        <AnimatePresence mode="wait">
          {hasLabel ? (
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14 }}
              className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.2em]"
            >
              {label}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ============================================================================
// 7. LIVING FOUNDING PASS 3D (Interactive Obsidian & Champagne-Gold Member Card)
// ============================================================================
export function LivingFoundingPass3D({
  holderName = "",
  serialCode,
  position,
  gsmRangeLabel = "240–460 GSM",
  brandName = "KNITX",
  statusLabel,
}: {
  holderName?: string;
  serialCode?: string | null;
  position?: number | null;
  gsmRangeLabel?: string;
  brandName?: string;
  statusLabel?: string;
}) {
  const displayHolder = holderName.trim()
    ? holderName.trim().toUpperCase()
    : "YOUR NAME";
  const displaySerial =
    serialCode?.trim() ||
    (position ? `KX-${String(position).padStart(4, "0")}` : "KX-0000");
  const isIssued = Boolean(serialCode || position);

  return (
    <KineticTiltCard
      maxTilt={8}
      sheenOpacity={0.22}
      dataCursor="PASS"
      className="mx-auto w-full max-w-[460px]"
    >
      <div
        id="kx-living-founding-pass"
        className="relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl border border-[#C9A96E]/40 bg-gradient-to-br from-[#17161A] via-[#0B0B0D] to-[#141210] p-6 text-[#F5F0E8] shadow-[0_28px_72px_rgba(0,0,0,0.55)] sm:p-7"
      >
        {/* Subtle Brushed Metallic Grain & Diagonal Hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(125deg, rgba(201,169,110,0.08) 0px, rgba(201,169,110,0.08) 1px, transparent 1px, transparent 18px)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#C9A96E]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-white/8 blur-3xl"
        />

        {/* Inner Engraved Champagne Frame */}
        <div className="relative z-10 flex h-full flex-col justify-between rounded-xl border border-[#C9A96E]/25 p-4 sm:p-5">
          {/* Card Top Row */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-[#C9A96E]">
                  FOUNDING MEMBER PASS
                </span>
              </div>
              <p className="mt-1.5 font-syne text-xl font-extrabold uppercase tracking-[-0.03em] text-[#F5F0E8] sm:text-2xl">
                {brandName}
              </p>
            </div>

            <div className="text-right">
              <span className="block font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#9D9589]">
                EDITION SERIAL
              </span>
              <span className="mt-0.5 block font-mono text-xs font-bold tracking-[0.16em] text-[#C9A96E] tabular-nums">
                {displaySerial}
              </span>
            </div>
          </div>

          {/* Center Emblem & Subtle Status */}
          <div className="flex items-center justify-between border-y border-white/10 py-3">
            <div>
              <span className="block font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#9D9589]">
                ATELIER ACCESS
              </span>
              <span className="mt-0.5 block font-editorial text-lg italic tracking-normal text-[#F5F0E8]">
                Core &amp; Privé Registry
              </span>
            </div>

            <span
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.2em]",
                isIssued
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-[#C9A96E]/40 bg-[#C9A96E]/10 text-[#C9A96E]"
              )}
            >
              {statusLabel || (isIssued ? "ACTIVE PASS" : "LIVE PREVIEW")}
            </span>
          </div>

          {/* Bottom Engraved Holder Name + Dynamic GSM */}
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="block font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#9D9589]">
                PASS HOLDER
              </span>
              <p
                data-testid="kx-founding-pass-holder"
                className="mt-0.5 truncate font-mono text-sm font-bold tracking-[0.18em] text-[#F5F0E8] sm:text-[15px]"
              >
                {displayHolder}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <span className="block font-mono text-[8.5px] uppercase tracking-[0.2em] text-[#9D9589]">
                CRAFT STANDARD
              </span>
              <span className="mt-0.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E6DCCB]">
                {gsmRangeLabel} · INDIA
              </span>
            </div>
          </div>
        </div>
      </div>
    </KineticTiltCard>
  );
}
