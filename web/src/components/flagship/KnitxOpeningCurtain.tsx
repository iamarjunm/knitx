"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface KnitxOpeningCurtainProps {
  loading: boolean;
  brandName?: string;
}

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export default function KnitxOpeningCurtain({
  loading,
  brandName = "KNITX",
}: KnitxOpeningCurtainProps) {
  const prefersReduced = useReducedMotion();
  const [progress, setProgress] = useState(loading ? 18 : 100);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(!loading);

  // Smooth live telemetry counter (00 -> 96 while loading, 100 on ready)
  useEffect(() => {
    if (done) return;
    if (loading) {
      setExiting(false);
      const timer = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 94) return 94;
          const step = prev < 50 ? 9 : prev < 80 ? 5 : 2;
          return Math.min(94, prev + step);
        });
      }, 45);
      return () => window.clearInterval(timer);
    }

    setProgress(100);
    if (prefersReduced) {
      setDone(true);
      return;
    }

    const holdTimer = window.setTimeout(() => {
      setExiting(true);
    }, 110);

    const finishTimer = window.setTimeout(() => {
      setDone(true);
    }, 760);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(finishTimer);
    };
  }, [loading, prefersReduced, done]);

  if (done) return null;

  const cleanWordmark = (brandName || "KNITX").trim().toUpperCase();
  const displayPct = String(Math.min(100, Math.max(0, progress))).padStart(
    2,
    "0"
  );

  return (
    <div
      id="kx-boot-loader"
      role="status"
      aria-live="polite"
      aria-label="Preparing KNITX flagship experience"
      className={`fixed inset-0 z-[100] h-[100svh] w-full overflow-hidden select-none ${
        exiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Top Curtain Blade */}
      <motion.div
        aria-hidden="true"
        initial={{ y: "0%" }}
        animate={{ y: exiting ? "-100%" : "0%" }}
        transition={{ duration: 0.55, ease: CURTAIN_EASE }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#070709] will-change-transform"
      >
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C9A96E]/55 to-transparent" />
      </motion.div>

      {/* Bottom Curtain Blade */}
      <motion.div
        aria-hidden="true"
        initial={{ y: "0%" }}
        animate={{ y: exiting ? "100%" : "0%" }}
        transition={{ duration: 0.55, ease: CURTAIN_EASE }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#070709] will-change-transform"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A96E]/55 to-transparent" />
      </motion.div>

      {/* Champagne-Gold Center Seam Flash on Curtain Part */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0.2, opacity: 0.35 }}
        animate={
          exiting
            ? { scaleX: 1, opacity: [0.85, 0] }
            : { scaleX: Math.max(0.25, progress / 100), opacity: 0.65 }
        }
        transition={{ duration: exiting ? 0.45 : 0.25, ease: CURTAIN_EASE }}
        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#C9A96E] to-transparent will-change-transform"
      />

      {/* Foreground Architectural Crosshair, Letter Compression & Counter */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: exiting ? 0 : 1, scale: exiting ? 0.96 : 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-[#F5F0E8]"
      >
        {/* Architectural Corner Frame Hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 180"
          className="pointer-events-none absolute h-[220px] w-[320px] opacity-35 sm:h-[260px] sm:w-[400px]"
          fill="none"
        >
          <motion.rect
            x="16"
            y="16"
            width="248"
            height="148"
            stroke="#C9A96E"
            strokeWidth="0.75"
            strokeDasharray="792"
            initial={{ strokeDashoffset: prefersReduced ? 0 : 792 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.line
            x1="140"
            y1="4"
            x2="140"
            y2="34"
            stroke="#C9A96E"
            strokeWidth="0.75"
            strokeDasharray="30"
            initial={{ strokeDashoffset: prefersReduced ? 0 : 30 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          />
          <motion.line
            x1="140"
            y1="146"
            x2="140"
            y2="176"
            stroke="#C9A96E"
            strokeWidth="0.75"
            strokeDasharray="30"
            initial={{ strokeDashoffset: prefersReduced ? 0 : 30 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          />
          <motion.circle
            cx="140"
            cy="90"
            r="46"
            stroke="#F5F0E8"
            strokeOpacity="0.16"
            strokeWidth="0.75"
            strokeDasharray="289"
            initial={{ strokeDashoffset: prefersReduced ? 0 : 289 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* Wordmark Letter-Tracking Compression (0.6em -> 0.26em) */}
        <motion.div
          initial={
            prefersReduced
              ? { letterSpacing: "0.26em", opacity: 1 }
              : { letterSpacing: "0.6em", opacity: 0.35 }
          }
          animate={{ letterSpacing: "0.26em", opacity: 1 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="font-syne text-2xl font-extrabold uppercase text-[#F5F0E8] sm:text-3xl"
        >
          {cleanWordmark}
        </motion.div>

        <div className="mt-6 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.26em] text-[#9D9589]">
          <span>ATELIER · INDIA</span>
          <span className="h-1 w-1 rounded-full bg-[#C9A96E]" />
          <span className="min-w-[36px] text-right font-semibold tabular-nums text-[#C9A96E]">
            {displayPct}%
          </span>
        </div>
      </motion.div>
    </div>
  );
}
