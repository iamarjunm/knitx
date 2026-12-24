"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface KnitxOpeningCurtainProps {
  loading: boolean;
  brandName?: string;
}

const REEL_FRAMES = [
  {
    src: "/images/v12-hero-flagship.jpg",
    label: "CAMPAIGN 01",
  },
  {
    src: "/images/v13-core-hoodie-obsidian.jpg",
    label: "KNITX CORE",
  },
  {
    src: "/images/v13-drops-shadow-runway.jpg",
    label: "KNITX PRIVÉ",
  },
  {
    src: "/images/v13-core-sweatshirt-sand.jpg",
    label: "MINERAL TERRY",
  },
  {
    src: "/images/v12-atelier-sunlit.jpg",
    label: "INDIA ATELIER",
  },
] as const;

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function KnitxOpeningCurtain({
  loading,
  brandName = "KNITX",
}: KnitxOpeningCurtainProps) {
  const prefersReduced = useReducedMotion();
  const [frameIndex, setFrameIndex] = useState(0);
  const [minSequenceDone, setMinSequenceDone] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const [phase, setPhase] = useState<"reel" | "expand" | "exit" | "done">(
    loading ? "reel" : "done"
  );

  const startedExitRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  // Cleanup any scheduled exit timers only on unmount
  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, []);

  // 35mm contact-sheet frame cadence + minimum showcase beat + hard failsafe ceiling
  useEffect(() => {
    if (phase === "done") return;
    if (prefersReduced) {
      setMinSequenceDone(true);
      setForceReady(true);
      return;
    }

    const reelInterval = window.setInterval(() => {
      if (startedExitRef.current) return;
      setFrameIndex((prev) => (prev + 1) % REEL_FRAMES.length);
    }, 150);

    const minTimer = window.setTimeout(() => {
      setMinSequenceDone(true);
    }, 760);

    const failsafeTimer = window.setTimeout(() => {
      setMinSequenceDone(true);
      setForceReady(true);
    }, 2400);

    return () => {
      window.clearInterval(reelInterval);
      window.clearTimeout(minTimer);
      window.clearTimeout(failsafeTimer);
    };
    // Intentionally run once on mount (or if reduced-motion changes)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReduced]);

  // One-shot deterministic transition: reel -> expand -> exit -> done (never cancels itself)
  useEffect(() => {
    if (startedExitRef.current) return;
    if (!minSequenceDone) return;
    if (loading && !forceReady) return;

    startedExitRef.current = true;

    if (prefersReduced) {
      setPhase("done");
      return;
    }

    setPhase("expand");
    const exitId = window.setTimeout(() => {
      setPhase("exit");
    }, 320);
    const doneId = window.setTimeout(() => {
      setPhase("done");
    }, 960);

    timersRef.current.push(exitId, doneId);
  }, [loading, minSequenceDone, forceReady, prefersReduced]);

  if (phase === "done") return null;

  const cleanWordmark = (brandName || "KNITX").trim().toUpperCase();
  const letters = cleanWordmark.split("");
  const currentFrame = REEL_FRAMES[frameIndex];
  const isExpanding = phase === "expand" || phase === "exit";

  return (
    <motion.div
      id="kx-boot-loader"
      role="status"
      aria-live="polite"
      aria-label={`Entering ${cleanWordmark}`}
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={{
        clipPath:
          phase === "exit"
            ? "inset(0% 0% 100% 0%)"
            : "inset(0% 0% 0% 0%)",
      }}
      transition={{ duration: 0.62, ease: CURTAIN_EASE }}
      className={`fixed inset-0 z-[100] flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#08080A] px-6 py-6 text-[#F5F2EC] select-none sm:px-10 sm:py-8 ${
        phase === "exit" ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Top Quiet Editorial Index */}
      <div className="relative z-20 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-white/55">
        <span>{cleanWordmark} · STUDIO</span>
        <span className="tabular-nums text-white/80">
          {String(frameIndex + 1).padStart(2, "0")} / 0{REEL_FRAMES.length}
        </span>
      </div>

      {/* Center Stage: Expanding 35mm Fashion Lookbook Aperture + Difference-Blended Monumental Wordmark */}
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={
            isExpanding
              ? {
                  scale: 1.42,
                  opacity: 0.92,
                }
              : {
                  scale: 1,
                  opacity: 1,
                }
          }
          transition={{
            duration: isExpanding ? 0.55 : 0.45,
            ease: isExpanding ? CURTAIN_EASE : REVEAL_EASE,
          }}
          className="relative aspect-[3/4] w-[220px] overflow-hidden bg-[#141418] shadow-[0_32px_90px_rgba(0,0,0,0.75)] sm:w-[290px] md:w-[320px]"
        >
          {REEL_FRAMES.map((frame, idx) => (
            <img
              key={frame.src}
              src={frame.src}
              alt=""
              aria-hidden="true"
              style={{
                opacity: idx === frameIndex ? 1 : 0,
                transform: idx === frameIndex ? "scale(1.03)" : "scale(1.1)",
              }}
              className="absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-200 ease-out"
            />
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/85">
            <span>{currentFrame.label}</span>
            <span>INDIA</span>
          </div>
        </motion.div>

        {/* Masked Rising Monumental Wordmark in Mix-Blend-Difference */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference">
          <div className="flex items-baseline overflow-hidden py-2">
            {letters.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                initial={
                  prefersReduced
                    ? { y: "0%", opacity: 1 }
                    : { y: "110%", opacity: 0 }
                }
                animate={
                  phase === "exit"
                    ? { y: "-105%", opacity: 0 }
                    : { y: "0%", opacity: 1 }
                }
                transition={{
                  duration: phase === "exit" ? 0.42 : 0.52,
                  delay: phase === "exit" ? idx * 0.025 : idx * 0.045,
                  ease: REVEAL_EASE,
                }}
                className="inline-block font-syne text-[clamp(3.6rem,13vw,11rem)] font-extrabold leading-[0.86] tracking-[-0.04em] text-white"
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Quiet Editorial Tagline + Expanding Film Strip Rule */}
      <div className="relative z-20 flex flex-col gap-3">
        <div className="h-[1px] w-full overflow-hidden bg-white/15">
          <motion.div
            initial={{ scaleX: 0.08 }}
            animate={{
              scaleX: isExpanding ? 1 : (frameIndex + 1) / REEL_FRAMES.length,
            }}
            transition={{ duration: 0.28, ease: REVEAL_EASE }}
            style={{ transformOrigin: "left center" }}
            className="h-full w-full bg-white"
          />
        </div>

        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/55">
          <AnimatePresence mode="wait">
            <motion.span
              key={currentFrame.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {currentFrame.label}
            </motion.span>
          </AnimatePresence>
          <span>CUT TO ORDER · ZERO DEADSTOCK</span>
        </div>
      </div>
    </motion.div>
  );
}
