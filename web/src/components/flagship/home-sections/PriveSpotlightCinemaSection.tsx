"use client";

import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  KineticMaskReveal,
  MagneticButton,
} from "@/components/flagship/KineticMotionPrimitives";
import { FLAGSHIP_MEDIA } from "@/lib/flagship-media";
import type { HomeSectionItem } from "@/lib/storefront-config";

export default function PriveSpotlightCinemaSection({
  section,
}: {
  section: HomeSectionItem;
}) {
  const { config } = useStorefrontConfig();
  const [torch, setTorch] = useState({ x: 52, y: 42, active: false });

  const priveName = config.subBrands?.prive?.name || "KNITX Privé";
  const priveTagline =
    section.customSubtitle?.trim() ||
    config.subBrands?.prive?.tagline ||
    "Numbered handmade drops, 1-of-1 archive outerwear, and invitation-only salon releases.";

  return (
    <section
      id="kx-prive-spotlight-cinema"
      data-kx-chapter="04C"
      data-kx-chapter-label="Privé Salon"
      className="relative overflow-x-clip border-t border-white/10 bg-[#070709] py-20 text-[#F5F0E8] sm:py-28"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left (5 cols): Editorial Privé Salon Copy + Magnetic Champagne CTAs */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#C9A96E]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>PRIVÉ SPOTLIGHT SALON · EDITION 001</span>
            </div>

            <KineticMaskReveal delay={0.05}>
              <h2 className="mt-4 font-editorial text-5xl leading-[0.92] font-normal italic tracking-[-0.02em] text-[#F5F0E8] sm:text-6xl lg:text-7xl">
                {section.customTitle?.trim() || priveName}
              </h2>
            </KineticMaskReveal>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#A0988C] sm:text-[15px]">
              {priveTagline}
            </p>

            {/* Serial Provenance Ledger Strip */}
            <div className="mt-7 grid grid-cols-2 gap-3 border-y border-white/10 py-5 font-mono text-[10px] uppercase tracking-[0.18em]">
              <div>
                <span className="block text-[#8E877B]">ALLOCATION</span>
                <span className="mt-1 block font-bold text-[#F5F0E8]">
                  1-OF-1 &amp; SMALL BATCH
                </span>
              </div>
              <div>
                <span className="block text-[#8E877B]">PROVENANCE</span>
                <span className="mt-1 block font-bold text-[#C9A96E]">
                  NUMBERED ARCHIVE TAG
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton
                href={section.customCtaHref?.trim() || "/prive"}
                variant="champagne"
                cursorLabel="PRIVÉ"
              >
                <span>{section.customCtaLabel?.trim() || "Enter KNITX Privé"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>

              <MagneticButton
                href="/#waitlist"
                variant="outline-light"
                cursorLabel="REGISTRY"
              >
                <span>Join Founding List</span>
              </MagneticButton>
            </div>
          </div>

          {/* Right (7 cols): Interactive Cursor-Torch Spotlight Unveiling Stage */}
          <div className="lg:col-span-7">
            <div
              data-cursor="UNVEIL"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setTorch({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                  active: true,
                });
              }}
              onMouseLeave={() =>
                setTorch((prev) => ({ ...prev, active: false }))
              }
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C9A96E]/30 bg-[#0B0B0E] shadow-[0_28px_72px_rgba(0,0,0,0.65)] sm:aspect-[16/11]"
            >
              {/* Dimmed Shadow Layer (Always Visible) */}
              <img
                src={FLAGSHIP_MEDIA.dropsShadowRunway}
                alt="Veiled KNITX Privé handmade archive garment"
                className="h-full w-full object-cover object-center opacity-30 brightness-50 grayscale-[40%]"
              />

              {/* Illuminated Golden Torch Layer Revealed Under Cursor */}
              <img
                src={FLAGSHIP_MEDIA.dropsShadowRunway}
                alt=""
                aria-hidden="true"
                style={{
                  maskImage: `radial-gradient(${torch.active ? "230px" : "160px"} circle at ${torch.x}% ${torch.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0) 100%)`,
                  WebkitMaskImage: `radial-gradient(${torch.active ? "230px" : "160px"} circle at ${torch.x}% ${torch.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0) 100%)`,
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-110 transition-all duration-150"
              />

              {/* Golden Ambient Torch Halo */}
              <div
                aria-hidden="true"
                style={{
                  background: `radial-gradient(280px circle at ${torch.x}% ${torch.y}%, rgba(201,169,110,0.22), transparent 70%)`,
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Top & Bottom Overlay Micro-Telemetry */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.2em]">
                <span className="rounded-full border border-[#C9A96E]/40 bg-[#070709]/80 px-3 py-1 text-[#C9A96E] backdrop-blur-md">
                  MOVE CURSOR TO ILLUMINATE ARCHIVE PIECE
                </span>
                <span className="hidden text-white/60 sm:inline">
                  KX-PRV-001
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/10 bg-[#070709]/80 px-5 py-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#B5AEA2] backdrop-blur-md">
                <span>HANDMADE IN SMALL BATCHES · ZERO RESTOCKS</span>
                <span className="text-[#C9A96E]">PRIVATE ALLOCATION</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
