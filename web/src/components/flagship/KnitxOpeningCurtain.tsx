"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface KnitxOpeningCurtainProps {
  loading: boolean;
  brandName?: string;
}

export default function KnitxOpeningCurtain({
  loading,
  brandName = "KNITX",
}: KnitxOpeningCurtainProps) {
  const prefersReduced = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(!loading);

  useEffect(() => {
    if (done) return;
    if (loading) {
      setExiting(false);
      return;
    }

    if (prefersReduced) {
      setDone(true);
      return;
    }

    setExiting(true);
    const timer = window.setTimeout(() => {
      setDone(true);
    }, 340);

    return () => window.clearTimeout(timer);
  }, [loading, prefersReduced, done]);

  if (done) return null;

  const cleanWordmark = (brandName || "KNITX").trim().toUpperCase();

  return (
    <motion.div
      id="kx-boot-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading KNITX"
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[100] flex h-[100svh] w-full flex-col items-center justify-center bg-[#FFFFFF] text-[#0A0A0A] select-none ${
        exiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <span className="font-syne text-xl font-extrabold uppercase tracking-[0.28em] sm:text-2xl">
        {cleanWordmark}
      </span>

      <div className="mt-5 h-[1px] w-16 overflow-hidden bg-[#E5E5E7]">
        <motion.div
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={exiting ? { x: "0%" } : { x: ["-100%", "100%"] }}
          transition={
            exiting
              ? { duration: 0.2 }
              : { repeat: Infinity, duration: 1.1, ease: "easeInOut" }
          }
          className="h-full w-full bg-[#0A0A0A]"
        />
      </div>
    </motion.div>
  );
}
