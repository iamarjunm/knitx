"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  KineticMaskReveal,
  KineticTiltCard,
  MagneticButton,
  ScrollParallaxPlate,
} from "@/components/flagship/KineticMotionPrimitives";
import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";

const PRODUCTION_STAGES = [
  {
    step: "01",
    label: "SINGLE SAMPLE",
    phase: "STAGE I · PROTOTYPING",
    description:
      "Only one physical garment per silhouette is cut and finished for editorial documentation. Zero speculative bulk stock.",
  },
  {
    step: "02",
    label: "SELECT PREVIEW",
    phase: "STAGE II · EXHIBITION",
    description:
      "Selected silhouettes from each drop are previewed publicly while remaining pieces unlock automatically once your account receives access.",
  },
  {
    step: "03",
    label: "PRIVATE CLAIM",
    phase: "STAGE III · ALLOCATION",
    description:
      "Admitted collector accounts claim either a curated small-batch run or a singular one-of-one garment—no access code required.",
  },
  {
    step: "04",
    label: "CUT TO ORDER",
    phase: "STAGE IV · FULFILLMENT",
    description:
      "Once claimed, each garment is cut, embroidered, hand-finished, individually numbered, and dispatched insured across India.",
  },
] as const;

const MATERIAL_SPECS = [
  {
    code: "MAT-01",
    spec: "CUSTOM-MILLED INDIAN COTTON & WOOL",
    metric: "HEAVYWEIGHT STRUCTURE",
    detail:
      "Dry-hand single jerseys, diagonal loopback French terry, waxed duck canvas, and heavy flat-bed jacquard knits milled for architectural drape.",
  },
  {
    code: "MAT-02",
    spec: "ARTISANAL ARI CHAIN-STITCHING",
    metric: "HAND-GUIDED KARIGAR WORK",
    detail:
      "Chain-stitch typography and geometric linework executed by skilled artisans using matte tonal and contrast threads.",
  },
  {
    code: "MAT-03",
    spec: "MULTI-PASS RAISED PUFF PRINTS",
    metric: "HIGH-DENSITY RELIEF",
    detail:
      "Layered ink applications cured across multiple passes to produce sculptural surface relief engineered to endure wear.",
  },
  {
    code: "MAT-04",
    spec: "NUMBERED WOVEN ARCHIVE TAGS",
    metric: "SERIAL PROVENANCE",
    detail:
      "Every piece carries an interior edition label recording its exact serial number, edition code, and creator credit.",
  },
  {
    code: "MAT-05",
    spec: "PERMANENT PATTERN RETIREMENT",
    metric: "ZERO RESTOCKS",
    detail:
      "Once an edition's small-batch or one-of-one allocation closes, the pattern block is archived permanently and never re-cut.",
  },
] as const;

export default function FlagshipAtelierClient() {
  const { config } = useStorefrontConfig();
  const prefersReduced = useReducedMotion();

  const tableStageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: tableProgress } = useScroll({
    target: tableStageRef,
    offset: ["start end", "center center"],
  });
  const tableScale = useTransform(tableProgress, [0, 1], [0.92, 1.0]);
  const tableRadius = useTransform(tableProgress, [0, 1], [20, 0]);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });

  const gsmRangeLabel =
    config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";

  const detailPlates = [
    {
      plate: "PLATE A · FLAT-BED KNITWEAR",
      spec: "520 GSM STRUCTURE",
      image: FLAGSHIP_MEDIA.knit1of1,
      alt: "Heavyweight flat-bed knitwear detail study",
      caption:
        "Singular one-of-one knit architecture engineered on industrial flat-bed gauges with zero repeat runs.",
    },
    {
      plate: "PLATE B · ARI CHAIN-STITCH JERSEY",
      spec: "310 GSM DRY-HAND",
      image: FLAGSHIP_MEDIA.chainStitchTee,
      alt: "Artisanal Ari chain-stitch heavyweight jersey detail study",
      caption:
        "Hand-guided karigar chain-stitch linework executed across dense combed Indian single jersey.",
    },
    {
      plate: "PLATE C · KNITX CORE MINERAL STACK",
      spec: `${gsmRangeLabel} ESSENTIALS`,
      image: FLAGSHIP_MEDIA.coreColorwaysStack,
      alt: "KNITX Core minimalist everyday essentials stacked in curated mineral colorways",
      caption:
        "Minimalist everyday essentials in curated mineral colorways, finished with subtle signature KNITX branding (tonal embroidery & woven labels).",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF9F7] text-[#0E0E10]">
      {/* Act 1 — Calm Warm Alabaster Editorial Spread */}
      <header
        id="kx-atelier-manifesto"
        data-kx-chapter="01"
        data-kx-chapter-label="Manifesto"
        className="border-b border-black/10 bg-[#FAF9F7] pt-24 pb-14 sm:pt-28 sm:pb-24"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 items-end gap-8 sm:gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold tracking-[0.22em] text-[#6B675E] uppercase">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#0E0E10]" />
                <span>THE ATELIER · SAMPLE-FIRST METHODOLOGY</span>
              </div>

              <KineticMaskReveal immediate delay={0.05}>
                <h1 className="mt-4 pb-1 text-[40px] leading-[0.98] tracking-[-0.03em] text-[#0E0E10] break-words sm:mt-5 sm:text-6xl lg:text-[82px]">
                  <span className="font-editorial font-normal italic tracking-[-0.01em] text-[#0E0E10]">
                    0% Deadstock.
                  </span>{" "}
                  <span className="font-syne font-extrabold uppercase">
                    CUT ONLY WHEN CLAIMED.
                  </span>
                </h1>
              </KineticMaskReveal>
            </div>

            <div className="lg:col-span-4">
              <KineticMaskReveal immediate delay={0.14}>
                <p className="pb-1 font-sans text-sm leading-relaxed text-[#5C5A54]">
                  KNITX operates without open stockrooms, seasonal markdowns, or
                  speculative overproduction. Every garment across every edition
                  is cut strictly to order from a single physical studio sample.
                </p>
              </KineticMaskReveal>

              <div className="mt-6 grid grid-cols-2 divide-x divide-black/10 border border-black/10 bg-[#F1EFEA] font-mono text-[10px] tracking-[0.14em] uppercase sm:tracking-[0.16em]">
                <div className="px-3.5 py-3.5 sm:px-4">
                  <span className="block text-[#6B675E]">PROTOTYPE</span>
                  <span className="mt-1 block font-semibold text-[#0E0E10]">
                    01 SAMPLE / DESIGN
                  </span>
                </div>
                <div className="px-3.5 py-3.5 sm:px-4">
                  <span className="block text-[#6B675E]">CRAFT WEIGHT</span>
                  <span className="mt-1 block font-semibold text-[#0E0E10]">
                    {gsmRangeLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll-Expanding Studio Table Photography */}
          <figure ref={tableStageRef} className="mt-12 sm:mt-16">
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { scale: tableScale, borderRadius: tableRadius }
              }
              data-cursor="ATELIER"
              className="relative aspect-[16/10] w-full overflow-hidden border border-black/10 bg-[#ECEAE4] shadow-[0_24px_64px_rgba(14,14,16,0.08)] will-change-transform sm:aspect-[21/9]"
            >
              <Image
                src={FLAGSHIP_MEDIA.atelierSunlit}
                alt="Sunlit KNITX atelier cutting room with heavyweight textile bolts and garment patterns"
                fill
                priority
                sizes="(max-width: 1440px) 100vw, 1440px"
                className="object-cover"
              />
            </motion.div>
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4 font-mono text-[10px] tracking-[0.16em] text-[#6B675E] uppercase sm:gap-3 sm:tracking-[0.18em]">
              <span>FIG. 01 — SUNLIT PATTERN CUTTING &amp; SAMPLE ATELIER</span>
              <span className="text-[#0E0E10]">
                INDIA · PERMANENT STUDIO STANDARD
              </span>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Act 2 — Scroll-Filling 4-Stage Editorial Timeline */}
      <section
        id="kx-atelier-timeline"
        data-kx-chapter="02"
        data-kx-chapter-label="Production Sequence"
        className="border-b border-black/10 bg-[#FAF9F7] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#6B675E] uppercase">
                02 · PRODUCTION SEQUENCE · FOUR STAGES
              </p>
              <KineticMaskReveal delay={0.05}>
                <h2 className="mt-3 text-[28px] leading-[1.0] tracking-[-0.02em] text-[#0E0E10] break-words sm:text-5xl">
                  <span className="font-syne font-extrabold uppercase">
                    FROM SINGLE SAMPLE
                  </span>{" "}
                  <span className="font-editorial font-normal italic text-[#47443E]">
                    to numbered dispatch.
                  </span>
                </h2>
              </KineticMaskReveal>
            </div>
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#6B675E] uppercase">
              04 CONTROLLED GATES
            </span>
          </div>

          <div
            ref={timelineRef}
            className="relative mt-14 pl-8 sm:pl-12"
          >
            {/* Base Track + Scroll-Filling Rail (scaleY) */}
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-black/10 sm:left-4"
            >
              <motion.div
                style={{
                  scaleY: prefersReduced ? 1 : timelineProgress,
                }}
                className="h-full w-full origin-top bg-[#0E0E10] will-change-transform"
              />
            </div>

            <div className="space-y-6">
              {PRODUCTION_STAGES.map((stage, idx) => (
                <motion.article
                  key={stage.step}
                  initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative grid grid-cols-1 gap-4 rounded-xl border border-black/10 bg-white p-6 shadow-[0_2px_12px_rgba(14,14,16,0.03)] sm:p-8 lg:grid-cols-12 lg:items-center"
                >
                  {/* Node Marker on Vertical Rail */}
                  <span
                    aria-hidden="true"
                    className="absolute top-8 -left-[30px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0E0E10] bg-[#FAF9F7] sm:-left-[40px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0E0E10]" />
                  </span>

                  <div className="flex items-baseline gap-4 lg:col-span-4">
                    <span className="font-editorial text-4xl italic leading-none text-[#0E0E10] sm:text-5xl">
                      {stage.step}
                    </span>
                    <div>
                      <span className="block font-syne text-sm font-extrabold uppercase tracking-[0.02em] text-[#0E0E10]">
                        {stage.label}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] tracking-[0.16em] text-[#6B675E] uppercase">
                        {stage.phase}
                      </span>
                    </div>
                  </div>

                  <p className="font-sans text-sm leading-relaxed text-[#5C5A54] lg:col-span-8">
                    {stage.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Act 3 — Parallax Material Study Plates + Spec Ledger */}
      <section
        id="kx-atelier-materials"
        data-kx-chapter="03"
        data-kx-chapter-label="Material Study"
        className="border-b border-black/10 bg-[#EFECE6] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#5C5A54] uppercase">
              03 · GARMENT DETAIL STUDY · MATERIAL SPECIFICATION
            </p>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-3 text-3xl leading-[0.98] tracking-[-0.02em] text-[#0E0E10] sm:text-5xl">
                <span className="font-syne font-extrabold uppercase">
                  HEAVYWEIGHT TEXTILES.
                </span>{" "}
                <span className="font-editorial font-normal italic text-[#3F3D38]">
                  Archival permanence.
                </span>
              </h2>
            </KineticMaskReveal>
          </div>

          {/* 3-Column Parallax & 3D Tilt Study Plates */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {detailPlates.map((plate, idx) => (
              <KineticTiltCard
                key={plate.plate}
                maxTilt={4}
                sheenOpacity={0.14}
                dataCursor="STUDY"
              >
                <figure className="flex h-full flex-col border border-black/10 bg-[#FAF9F7] p-4 sm:p-5">
                  <ScrollParallaxPlate
                    className="aspect-[3/4] w-full bg-[#E6E3DC]"
                    offsetY={idx === 1 ? ["6%", "-6%"] : ["-6%", "6%"]}
                    scaleRange={[1.12, 1.02]}
                  >
                    <div className="relative h-full w-full">
                      <Image
                        src={plate.image}
                        alt={plate.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 31vw"
                        className="object-cover"
                      />
                    </div>
                  </ScrollParallaxPlate>
                  <figcaption className="mt-4 flex flex-1 flex-col justify-between">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3 font-mono text-[10px] tracking-[0.16em] uppercase">
                      <span className="font-semibold text-[#0E0E10]">
                        {plate.plate}
                      </span>
                      <span className="text-[#6B675E]">{plate.spec}</span>
                    </div>
                    <p className="mt-3 font-sans text-xs leading-relaxed text-[#5C5A54]">
                      {plate.caption}
                    </p>
                  </figcaption>
                </figure>
              </KineticTiltCard>
            ))}
          </div>

          {/* Crisp Material Spec Table */}
          <div className="mt-14 overflow-hidden rounded-xl border border-black/10 bg-[#FAF9F7]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 bg-[#0E0E10] px-6 py-4 text-[#F5F0E8]">
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase">
                MATERIAL SPECIFICATION TABLE · {gsmRangeLabel}
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#C9A96E] uppercase">
                HELD CONSTANT ACROSS EVERY EDITION
              </span>
            </div>

            <div className="divide-y divide-black/10">
              {MATERIAL_SPECS.map((row) => (
                <div
                  key={row.code}
                  className="grid grid-cols-1 gap-4 px-6 py-6 transition-colors hover:bg-white md:grid-cols-12 md:items-baseline"
                >
                  <div className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#6B675E] uppercase md:col-span-2">
                    {row.code}
                  </div>
                  <div className="md:col-span-4">
                    <p className="font-syne text-sm font-extrabold tracking-[0.02em] text-[#0E0E10] uppercase">
                      {row.spec}
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#6B675E] uppercase">
                      {row.metric}
                    </p>
                  </div>
                  <p className="font-sans text-xs leading-relaxed text-[#5C5A54] sm:text-sm md:col-span-6">
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Act 4 — Quiet Obsidian Closing Spread */}
      <section
        id="kx-atelier-closing"
        data-kx-chapter="04"
        data-kx-chapter-label="Explore Houses"
        className="bg-[#0E0E10] py-20 text-[#F5F0E8] sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#C9A96E] uppercase">
                CURRENT EDITION · KNITX CORE · PERMANENT ARCHIVE
              </p>
              <KineticMaskReveal delay={0.05}>
                <h2 className="mt-4 text-4xl leading-[0.94] tracking-[-0.02em] text-[#F5F0E8] sm:text-6xl">
                  <span className="font-syne font-extrabold uppercase">
                    FEWER GARMENTS.
                  </span>{" "}
                  <span className="font-editorial font-normal italic text-[#E7D6B6]">
                    Built to outlast seasons.
                  </span>
                </h2>
              </KineticMaskReveal>
              <p className="mt-5 max-w-xl font-sans text-sm leading-relaxed text-[#A0988C]">
                Enter the active private drop, inspect the heavyweight KNITX
                CORE wardrobe, or review our sequential editions calendar.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <MagneticButton
                href="/core"
                variant="light"
                cursorLabel="CORE"
              >
                <span>KNITX Core</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>

              <MagneticButton
                href="/prive"
                variant="champagne"
                cursorLabel="PRIVÉ"
              >
                <span>KNITX Privé</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>

              <MagneticButton
                href="/archive"
                variant="outline-light"
                cursorLabel="ARCHIVE"
              >
                <span>Editions &amp; Archive</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
