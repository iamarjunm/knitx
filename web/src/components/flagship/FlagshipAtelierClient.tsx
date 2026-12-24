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
  const { config, resolvedPalette } = useStorefrontConfig();
  const prefersReduced = useReducedMotion();
  const atelierLayout =
    config.siteAccess?.pageLayouts?.atelier || "brand_manifesto";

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

  const timelineSection = (
    <section
      id="kx-atelier-timeline"
      data-kx-chapter="02"
      data-kx-chapter-label="Production Sequence"
      style={{
        backgroundColor: resolvedPalette.bg,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              style={{ color: resolvedPalette.muted }}
              className="font-mono text-[10px] font-semibold tracking-[0.22em] uppercase"
            >
              02 · PRODUCTION SEQUENCE · FOUR STAGES
            </p>
            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-3 text-[28px] leading-[1.0] tracking-[-0.02em] break-words sm:text-5xl">
                <span className="font-syne font-extrabold uppercase">
                  FROM SINGLE SAMPLE
                </span>{" "}
                <span
                  style={{ color: resolvedPalette.muted }}
                  className="font-editorial font-normal italic"
                >
                  to numbered dispatch.
                </span>
              </h2>
            </KineticMaskReveal>
          </div>
          <span
            style={{ color: resolvedPalette.muted }}
            className="font-mono text-[10px] tracking-[0.18em] uppercase"
          >
            04 CONTROLLED GATES
          </span>
        </div>

        <div ref={timelineRef} className="relative mt-14 pl-8 sm:pl-12">
          {/* Base Track + Scroll-Filling Rail (scaleY) */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: resolvedPalette.border }}
            className="absolute top-2 bottom-2 left-2.5 w-[2px] sm:left-4"
          >
            <motion.div
              style={{
                scaleY: prefersReduced ? 1 : timelineProgress,
                backgroundColor: resolvedPalette.ink,
              }}
              className="h-full w-full origin-top will-change-transform"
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
                style={{
                  backgroundColor: resolvedPalette.surface,
                  borderColor: resolvedPalette.border,
                }}
                className="relative grid grid-cols-1 gap-4 rounded-xl border p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
              >
                <span
                  aria-hidden="true"
                  style={{
                    borderColor: resolvedPalette.ink,
                    backgroundColor: resolvedPalette.bg,
                  }}
                  className="absolute top-8 -left-[30px] flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[40px]"
                >
                  <span
                    style={{ backgroundColor: resolvedPalette.ink }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                </span>

                <div className="flex items-baseline gap-4 lg:col-span-4">
                  <span className="font-editorial text-4xl italic leading-none sm:text-5xl">
                    {stage.step}
                  </span>
                  <div>
                    <span className="block font-syne text-sm font-extrabold uppercase tracking-[0.02em]">
                      {stage.label}
                    </span>
                    <span
                      style={{ color: resolvedPalette.muted }}
                      className="mt-0.5 block font-mono text-[10px] tracking-[0.16em] uppercase"
                    >
                      {stage.phase}
                    </span>
                  </div>
                </div>

                <p
                  style={{ color: resolvedPalette.muted }}
                  className="font-sans text-sm leading-relaxed lg:col-span-8"
                >
                  {stage.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  const materialsSection = (
    <section
      id="kx-atelier-materials"
      data-kx-chapter="03"
      data-kx-chapter-label="Material Study"
      style={{
        backgroundColor: resolvedPalette.surface,
        borderColor: resolvedPalette.border,
        color: resolvedPalette.ink,
      }}
      className="border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="mb-12 max-w-2xl">
          <p
            style={{ color: resolvedPalette.muted }}
            className="font-mono text-[10px] font-semibold tracking-[0.22em] uppercase"
          >
            03 · GARMENT DETAIL STUDY · MATERIAL SPECIFICATION
          </p>
          <KineticMaskReveal delay={0.05}>
            <h2 className="mt-3 text-3xl leading-[0.98] tracking-[-0.02em] sm:text-5xl">
              <span className="font-syne font-extrabold uppercase">
                HEAVYWEIGHT TEXTILES.
              </span>{" "}
              <span
                style={{ color: resolvedPalette.muted }}
                className="font-editorial font-normal italic"
              >
                Archival permanence.
              </span>
            </h2>
          </KineticMaskReveal>
        </div>

        {/* Crisp Material Spec Table (leads first in fabric_dossier layout) */}
        <div
          style={{
            borderColor: resolvedPalette.border,
            backgroundColor: resolvedPalette.bg,
          }}
          className={
            atelierLayout === "fabric_dossier"
              ? "mb-14 overflow-hidden rounded-xl border"
              : "mt-14 order-2 overflow-hidden rounded-xl border"
          }
        >
          <div
            style={{
              backgroundColor: resolvedPalette.ink,
              color: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
            }}
            className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4"
          >
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase">
              MATERIAL SPECIFICATION TABLE · {gsmRangeLabel}
            </span>
            <span className="font-mono text-[10px] tracking-[0.18em] opacity-75 uppercase">
              HELD CONSTANT ACROSS EVERY EDITION
            </span>
          </div>

          <div
            style={{ borderColor: resolvedPalette.border }}
            className="divide-y"
          >
            {MATERIAL_SPECS.map((row) => (
              <div
                key={row.code}
                style={{ borderColor: resolvedPalette.border }}
                className="grid grid-cols-1 gap-4 px-6 py-6 md:grid-cols-12 md:items-baseline"
              >
                <div
                  style={{ color: resolvedPalette.muted }}
                  className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase md:col-span-2"
                >
                  {row.code}
                </div>
                <div className="md:col-span-4">
                  <p className="font-syne text-sm font-extrabold tracking-[0.02em] uppercase">
                    {row.spec}
                  </p>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-1 font-mono text-[10px] tracking-[0.14em] uppercase"
                  >
                    {row.metric}
                  </p>
                </div>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="font-sans text-xs leading-relaxed sm:text-sm md:col-span-6"
                >
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Column Parallax & 3D Tilt Study Plates */}
        <div
          className={
            atelierLayout === "fabric_dossier"
              ? "grid grid-cols-1 gap-8 md:grid-cols-3"
              : "mt-14 grid grid-cols-1 gap-8 md:grid-cols-3"
          }
        >
          {detailPlates.map((plate, idx) => (
            <KineticTiltCard
              key={plate.plate}
              maxTilt={4}
              sheenOpacity={0.14}
              dataCursor="STUDY"
            >
              <figure
                style={{
                  borderColor: resolvedPalette.border,
                  backgroundColor: resolvedPalette.bg,
                }}
                className="flex h-full flex-col border p-4 sm:p-5"
              >
                <ScrollParallaxPlate
                  className="aspect-[3/4] w-full bg-black/5"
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
                  <div
                    style={{ borderColor: resolvedPalette.border }}
                    className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 font-mono text-[10px] tracking-[0.16em] uppercase"
                  >
                    <span className="font-semibold">{plate.plate}</span>
                    <span style={{ color: resolvedPalette.muted }}>
                      {plate.spec}
                    </span>
                  </div>
                  <p
                    style={{ color: resolvedPalette.muted }}
                    className="mt-3 font-sans text-xs leading-relaxed"
                  >
                    {plate.caption}
                  </p>
                </figcaption>
              </figure>
            </KineticTiltCard>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div
      style={{
        backgroundColor: resolvedPalette.bg,
        color: resolvedPalette.ink,
      }}
      className="min-h-screen overflow-x-clip"
    >
      {/* Act 1 — Clean Theme-Consistent Atelier Header */}
      <header
        id="kx-atelier-manifesto"
        data-kx-chapter="01"
        data-kx-chapter-label="Manifesto"
        style={{
          backgroundColor: resolvedPalette.bg,
          borderColor: resolvedPalette.border,
          color: resolvedPalette.ink,
        }}
        className="border-b pt-24 pb-14 sm:pt-28 sm:pb-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 items-end gap-8 sm:gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold tracking-[0.22em] opacity-65 uppercase">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                <span>THE ATELIER · SAMPLE-FIRST METHODOLOGY</span>
              </div>

              <KineticMaskReveal immediate delay={0.05}>
                <h1 className="mt-4 pb-1 text-[40px] leading-[0.98] tracking-[-0.03em] break-words sm:mt-5 sm:text-6xl lg:text-[82px]">
                  <span className="font-editorial font-normal italic tracking-[-0.01em]">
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
                <p className="pb-1 font-sans text-sm leading-relaxed opacity-70">
                  KNITX operates without open stockrooms, seasonal markdowns, or
                  speculative overproduction. Every garment across every edition
                  is cut strictly to order from a single physical studio sample.
                </p>
              </KineticMaskReveal>

              <div
                style={{
                  backgroundColor: config.theme?.customPalette?.surface || "#F4F4F5",
                  borderColor: config.theme?.customPalette?.border || "#E5E5E7",
                }}
                className="mt-6 grid grid-cols-2 divide-x border font-mono text-[10px] tracking-[0.14em] uppercase sm:tracking-[0.16em]"
              >
                <div className="px-3.5 py-3.5 sm:px-4">
                  <span className="block opacity-60">PROTOTYPE</span>
                  <span className="mt-1 block font-semibold">
                    01 SAMPLE / DESIGN
                  </span>
                </div>
                <div className="px-3.5 py-3.5 sm:px-4">
                  <span className="block opacity-60">CRAFT WEIGHT</span>
                  <span className="mt-1 block font-semibold">
                    {gsmRangeLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll-Expanding Studio Table Photography (omitted in minimal_studio) */}
          {atelierLayout !== "minimal_studio" ? (
            <figure ref={tableStageRef} className="mt-12 sm:mt-16">
              <motion.div
                style={{
                  ...(prefersReduced
                    ? undefined
                    : { scale: tableScale, borderRadius: tableRadius }),
                  borderColor: resolvedPalette.border,
                  backgroundColor: resolvedPalette.surface,
                }}
                data-cursor="ATELIER"
                className="relative aspect-[16/10] w-full overflow-hidden border will-change-transform sm:aspect-[21/9]"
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
              <figcaption
                style={{
                  borderColor: resolvedPalette.border,
                  color: resolvedPalette.muted,
                }}
                className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b pb-4 font-mono text-[10px] tracking-[0.16em] uppercase sm:gap-3 sm:tracking-[0.18em]"
              >
                <span>FIG. 01 — SUNLIT PATTERN CUTTING &amp; SAMPLE ATELIER</span>
                <span style={{ color: resolvedPalette.ink }}>
                  INDIA · PERMANENT STUDIO STANDARD
                </span>
              </figcaption>
            </figure>
          ) : null}
        </div>
      </header>

      {/* Layout-Adaptive Atelier Body */}
      {atelierLayout === "minimal_studio" ? (
        <section
          style={{
            backgroundColor: resolvedPalette.bg,
            borderColor: resolvedPalette.border,
          }}
          className="border-b py-14 sm:py-20"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 sm:px-10 lg:grid-cols-2 lg:px-14">
            <div className="space-y-4">
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                Production Stages
              </p>
              <div
                style={{ borderColor: resolvedPalette.border }}
                className="divide-y border-t border-b"
              >
                {PRODUCTION_STAGES.map((stage) => (
                  <div
                    key={stage.step}
                    style={{ borderColor: resolvedPalette.border }}
                    className="py-4"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-editorial text-2xl italic">
                        {stage.step}
                      </span>
                      <span className="font-syne text-xs font-extrabold uppercase">
                        {stage.label}
                      </span>
                    </div>
                    <p
                      style={{ color: resolvedPalette.muted }}
                      className="mt-1 text-xs leading-relaxed"
                    >
                      {stage.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p
                style={{ color: resolvedPalette.muted }}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                Material Specifications · {gsmRangeLabel}
              </p>
              <div
                style={{ borderColor: resolvedPalette.border }}
                className="divide-y border-t border-b"
              >
                {MATERIAL_SPECS.map((row) => (
                  <div
                    key={row.code}
                    style={{ borderColor: resolvedPalette.border }}
                    className="py-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-syne text-xs font-extrabold uppercase">
                        {row.spec}
                      </span>
                      <span
                        style={{ color: resolvedPalette.muted }}
                        className="font-mono text-[9.5px] uppercase"
                      >
                        {row.code}
                      </span>
                    </div>
                    <p
                      style={{ color: resolvedPalette.muted }}
                      className="mt-1 text-xs leading-relaxed"
                    >
                      {row.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : atelierLayout === "fabric_dossier" ? (
        <>
          {materialsSection}
          {timelineSection}
        </>
      ) : (
        <>
          {timelineSection}
          {materialsSection}
        </>
      )}

      {/* Act 4 — Quiet Closing Spread */}
      <section
        id="kx-atelier-closing"
        data-kx-chapter="04"
        data-kx-chapter-label="Explore Houses"
        style={{
          backgroundColor: resolvedPalette.ink,
          color: resolvedPalette.bg,
        }}
        className="py-20 sm:py-24"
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
