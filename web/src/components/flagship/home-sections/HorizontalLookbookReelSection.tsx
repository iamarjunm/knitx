"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";
import type { HomeSectionItem } from "@/lib/storefront-config";

interface ReelPlate {
  index: string;
  house: "KNITX CORE" | "KNITX PRIVÉ";
  title: string;
  spec: string;
  image: string;
  href: string;
}

export default function HorizontalLookbookReelSection({
  section,
}: {
  section: HomeSectionItem;
}) {
  const { config, resolvedPalette } = useStorefrontConfig();
  const scrollRef = useRef<HTMLDivElement | null>(null);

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
    },
    {
      index: "02",
      house: "KNITX PRIVÉ",
      title: "Monsoon Shadow Runway",
      spec: "1-OF-1 HANDMADE ARCHIVE",
      image: FLAGSHIP_MEDIA.dropsShadowRunway,
      href: "/prive",
    },
    {
      index: "03",
      house: "KNITX CORE",
      title: "Monochrome Core Set",
      spec: "GARMENT-DYED UNIFORM",
      image: FLAGSHIP_MEDIA.coreJoggerSet,
      href: "/core",
    },
    {
      index: "04",
      house: "KNITX PRIVÉ",
      title: "Flat-Bed Jacquard Study",
      spec: "520 GSM SINGLE EDITION",
      image: FLAGSHIP_MEDIA.knit1of1,
      href: "/drops",
    },
    {
      index: "05",
      house: "KNITX CORE",
      title: "Chalk & Concrete Duo",
      spec: `CURATED MINERAL TONES · ${gsmRangeLabel}`,
      image: FLAGSHIP_MEDIA.coreCampaignDuo,
      href: "/core",
    },
    {
      index: "06",
      house: "KNITX PRIVÉ",
      title: "Ari Chain-Stitch Detail",
      spec: "HAND-GUIDED KARIGAR WORK",
      image: FLAGSHIP_MEDIA.chainStitchTee,
      href: "/atelier",
    },
  ];

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <section
      id="kx-horizontal-lookbook-reel"
      data-kx-chapter="03B"
      data-kx-chapter-label="Lookbook Reel"
      style={{
        backgroundColor: resolvedPalette.surface,
        color: resolvedPalette.ink,
        borderColor: resolvedPalette.border,
      }}
      className="overflow-x-clip border-t py-16 sm:py-20"
    >
      <div className="mx-auto mb-8 flex w-full max-w-[1600px] flex-col gap-4 px-4 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span
            style={{ color: resolvedPalette.muted }}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em]"
          >
            LOOKBOOK FILMSTRIP · {gsmRangeLabel}
          </span>
          <h2 className="mt-2 text-3xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
            <span className="font-syne font-extrabold uppercase">
              {section.customTitle?.trim() || "HORIZONTAL LOOKBOOK"}
            </span>{" "}
            <span
              style={{ color: resolvedPalette.muted }}
              className="font-editorial font-normal italic"
            >
              Reel
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            suppressHydrationWarning
            aria-label="Scroll lookbook left"
            onClick={() => scrollByAmount(-1)}
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
              color: resolvedPalette.ink,
            }}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border transition-opacity hover:opacity-75"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            suppressHydrationWarning
            aria-label="Scroll lookbook right"
            onClick={() => scrollByAmount(1)}
            style={{
              backgroundColor: resolvedPalette.bg,
              borderColor: resolvedPalette.border,
              color: resolvedPalette.ink,
            }}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border transition-opacity hover:opacity-75"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href={section.customCtaHref?.trim() || "/core"}
            style={{
              backgroundColor: resolvedPalette.ink,
              color: resolvedPalette.bg,
            }}
            className="inline-flex h-10 items-center gap-2 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-85"
          >
            <span>{section.customCtaLabel?.trim() || "View Lookbook"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar mx-auto flex max-w-[1600px] snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:px-8"
      >
        {plates.map((plate) => (
          <Link
            key={plate.index}
            href={plate.href}
            className="group flex w-[78vw] max-w-[340px] shrink-0 snap-start flex-col"
          >
            <div
              style={{
                borderColor: resolvedPalette.border,
                backgroundColor: resolvedPalette.bg,
              }}
              className="relative aspect-[3/4] w-full overflow-hidden border"
            >
              <img
                src={plate.image}
                alt={plate.title}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-white/95">
                <span>{plate.index} / 06</span>
                <span className="opacity-50">·</span>
                <span>{plate.house}</span>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="font-editorial text-xl italic leading-tight group-hover:underline group-hover:underline-offset-4">
                  {plate.title}
                </h3>
                <p
                  style={{ color: resolvedPalette.muted }}
                  className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em]"
                >
                  {plate.spec}
                </p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
