"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  KineticMaskReveal,
  MagneticButton,
} from "@/components/flagship/KineticMotionPrimitives";
import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";
import type { HomeSectionItem } from "@/lib/storefront-config";

interface ReelPlate {
  index: string;
  house: "KNITX CORE" | "KNITX PRIVÉ";
  title: string;
  spec: string;
  image: string;
  href: string;
  cursor: string;
}

export default function HorizontalLookbookReelSection({
  section,
}: {
  section: HomeSectionItem;
}) {
  const { config } = useStorefrontConfig();
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(1);

  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";

  const plates: ReelPlate[] = [
    {
      index: "01",
      house: "KNITX CORE",
      title: "Obsidian Boxy Hoodie",
      spec: `HEAVYWEIGHT FLEECE · ${gsmRangeLabel}`,
      image: FLAGSHIP_MEDIA.coreHoodieObsidian,
      href: "/core/core-kx-01?color=washed-obsidian",
      cursor: "CORE",
    },
    {
      index: "02",
      house: "KNITX PRIVÉ",
      title: "Monsoon Shadow Runway",
      spec: "1-OF-1 HANDMADE ARCHIVE",
      image: FLAGSHIP_MEDIA.dropsShadowRunway,
      href: "/prive",
      cursor: "PRIVÉ",
    },
    {
      index: "03",
      house: "KNITX CORE",
      title: "Monochrome Core Set",
      spec: "GARMENT-DYED UNIFORM",
      image: FLAGSHIP_MEDIA.coreJoggerSet,
      href: "/core",
      cursor: "CORE",
    },
    {
      index: "04",
      house: "KNITX PRIVÉ",
      title: "Flat-Bed Jacquard Study",
      spec: "520 GSM SINGLE EDITION",
      image: FLAGSHIP_MEDIA.knit1of1,
      href: "/drops",
      cursor: "DROPS",
    },
    {
      index: "05",
      house: "KNITX CORE",
      title: "Chalk & Concrete Duo",
      spec: `CURATED MINERAL TONES · ${gsmRangeLabel}`,
      image: FLAGSHIP_MEDIA.coreCampaignDuo,
      href: "/core",
      cursor: "CORE",
    },
    {
      index: "06",
      house: "KNITX PRIVÉ",
      title: "Ari Chain-Stitch Detail",
      spec: "HAND-GUIDED KARIGAR WORK",
      image: FLAGSHIP_MEDIA.chainStitchTee,
      href: "/atelier",
      cursor: "ATELIER",
    },
  ];

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(scrollYProgress, [0, 1], ["2%", "-48%"]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(plates.length, Math.max(1, Math.round(latest * (plates.length - 1)) + 1));
    setActiveIndex(idx);
  });

  return (
    <section
      id="kx-horizontal-lookbook-reel"
      ref={containerRef}
      data-kx-chapter="03B"
      data-kx-chapter-label="Lookbook Reel"
      className="relative bg-[#0C0C0E] text-[#F5F0E8] lg:h-[190svh]"
    >
      {/* Desktop Sticky Cinema Viewport (NO overflow-hidden on outer ancestor!) */}
      <div className="flex flex-col justify-center overflow-x-clip py-16 lg:sticky lg:top-0 lg:h-[100svh] lg:py-0">
        {/* Top Editorial Header Strip */}
        <div className="mx-auto mb-8 flex w-full max-w-[1600px] flex-col gap-4 px-4 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
              LOOKBOOK FILMSTRIP · {gsmRangeLabel}
            </span>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-2 text-3xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
                <span className="font-syne font-extrabold uppercase">
                  {section.customTitle?.trim() || "HORIZONTAL LOOKBOOK"}
                </span>{" "}
                <span className="font-editorial font-normal italic text-[#E7D6B6]">
                  Reel
                </span>
              </h2>
            </KineticMaskReveal>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#A0988C] lg:flex">
              <span className="font-bold text-[#F5F0E8] tabular-nums">
                {String(activeIndex).padStart(2, "0")}
              </span>
              <span className="h-px w-8 bg-white/25" />
              <span className="tabular-nums">
                {String(plates.length).padStart(2, "0")}
              </span>
            </div>
            <MagneticButton
              href={section.customCtaHref?.trim() || "/core"}
              variant="outline-light"
              size="sm"
              cursorLabel="EXPLORE"
            >
              <span>{section.customCtaLabel?.trim() || "View Lookbook"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </MagneticButton>
          </div>
        </div>

        {/* Desktop Scroll-Scrubbed Horizontal Filmstrip */}
        <div className="hidden overflow-x-clip lg:block">
          <motion.div
            style={prefersReduced ? undefined : { x: trackX }}
            className="flex w-max items-stretch gap-6 px-8 will-change-transform"
          >
            {plates.map((plate) => (
              <Link
                key={plate.index}
                href={plate.href}
                data-cursor={plate.cursor}
                className="group relative flex w-[340px] shrink-0 flex-col xl:w-[390px]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#141418]">
                  <img
                    src={plate.image}
                    alt={plate.title}
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                  <div className="absolute top-4 left-4 flex items-center gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-white/90">
                    <span className="text-[#C9A96E]">{plate.index} / 06</span>
                    <span className="opacity-40">·</span>
                    <span>{plate.house}</span>
                  </div>
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-2xl italic leading-tight text-[#F5F0E8] group-hover:text-[#C9A96E] transition-colors">
                      {plate.title}
                    </h3>
                    <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8E877B]">
                      {plate.spec}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C9A96E] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </motion.div>
        </div>

        {/* Mobile / Tablet Touch-Scroll Snap Strip (Zero Page Overflow) */}
        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-8 lg:hidden">
          {plates.map((plate) => (
            <Link
              key={`mob-${plate.index}`}
              href={plate.href}
              className="group flex w-[76vw] max-w-[300px] shrink-0 snap-center flex-col"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#141418]">
                <img
                  src={plate.image}
                  alt={plate.title}
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
                <span className="absolute top-3 left-3 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#C9A96E]">
                  {plate.index} / 06 · {plate.house}
                </span>
              </div>
              <h3 className="mt-3 font-editorial text-xl italic text-[#F5F0E8]">
                {plate.title}
              </h3>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#8E877B]">
                {plate.spec}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
