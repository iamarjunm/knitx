"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { CreatorSubmissionItem } from "@/lib/types";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  cleanFlagshipText,
  getFlagshipCleanImage,
} from "@/lib/flagship-media";

interface FlagshipSubmitClientProps {
  initialSubmissions: CreatorSubmissionItem[];
}

const CATEGORIES = [
  "Small-Batch Hoodie",
  "Small-Batch Tee",
  "1-of-1 Outerwear",
  "1-of-1 Knitwear",
  "Small-Batch Bottoms",
] as const;

const CREATOR_BRIEF_STEPS = [
  {
    step: "01",
    title: "ORIGINAL SPEC SHEET",
    summary: "Silhouette, textile GSM & surface craft",
    detail:
      "Pitch an original garment with concrete fabric weight, weave structure, embroidery or print technique, and finishing notes.",
  },
  {
    step: "02",
    title: "COMMUNITY BALLOT",
    summary: "Shortlisted silhouettes go to public vote",
    detail:
      "Our studio reviews structural feasibility before advancing shortlisted entries directly to the live collector ballot.",
  },
  {
    step: "03",
    title: "SAMPLED & CREDITED",
    summary: "Cut in micro-runs with woven creator credit",
    detail:
      "Winning silhouettes enter single-sample prototyping, launch in numbered runs, and carry permanent interior creator attribution.",
  },
] as const;

function formatHandle(handle: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return "@creator";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

function getStatusBadge(status: CreatorSubmissionItem["status"]): {
  label: string;
  tone: "accent" | "ink" | "muted";
} {
  if (status === "selected") {
    return {
      label: "SELECTED",
      tone: "accent",
    };
  }
  if (status === "approved_for_vote") {
    return {
      label: "ON BALLOT",
      tone: "ink",
    };
  }
  return {
    label: "UNDER REVIEW",
    tone: "muted",
  };
}

function isPreviewableUrl(raw: string): boolean {
  const trimmed = raw.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

export default function FlagshipSubmitClient({
  initialSubmissions,
}: FlagshipSubmitClientProps) {
  const { config } = useStorefrontConfig();
  const [mounted, setMounted] = useState(false);
  const [submissions, setSubmissions] =
    useState<CreatorSubmissionItem[]>(initialSubmissions);

  const [title, setTitle] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [creatorHandle, setCreatorHandle] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [craftsmanshipNotes, setCraftsmanshipNotes] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CreatorSubmissionItem | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setPreviewFailed(false);
  }, [imageUrl]);

  const priveConfig = config.subBrands?.prive;
  const privePalette = {
    bg: priveConfig?.palette?.bg || "#070709",
    surface: priveConfig?.palette?.surface || "#111114",
    ink: priveConfig?.palette?.ink || "#F5F0E8",
    muted: priveConfig?.palette?.muted || "#9D9589",
    accent: priveConfig?.palette?.accent || "#C9A96E",
    accentForeground: priveConfig?.palette?.accentForeground || "#070709",
    border: priveConfig?.palette?.border || "#262320",
  };

  const accent = privePalette.accent;

  const trimmedImageUrl = imageUrl.trim();
  const showImagePreview =
    trimmedImageUrl.length > 0 && isPreviewableUrl(trimmedImageUrl);
  const safePreviewSrc = showImagePreview
    ? getFlagshipCleanImage(trimmedImageUrl, 0)
    : "";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const cleanTitle = title.trim();
    const cleanName = creatorName.trim();
    const cleanNotes = craftsmanshipNotes.trim();
    const cleanHandle = creatorHandle.trim();
    const cleanEmail = email.trim();

    if (!cleanTitle || !cleanName || !cleanNotes) {
      setErrorMessage(
        "Complete the concept title, creator name, and fabric & craftsmanship notes."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          creatorName: cleanName,
          creatorHandle: cleanHandle,
          email: cleanEmail || undefined,
          category,
          craftsmanshipNotes: cleanNotes,
          imageUrl: showImagePreview ? safePreviewSrc : undefined,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        submission?: CreatorSubmissionItem;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Unable to submit concept right now.");
      }

      const created: CreatorSubmissionItem = data.submission ?? {
        _id: `sub_${Date.now()}`,
        title: cleanTitle,
        creatorName: cleanName,
        creatorHandle: formatHandle(cleanHandle || cleanName),
        category,
        craftsmanshipNotes: cleanNotes,
        imageUrl: showImagePreview ? safePreviewSrc : undefined,
        createdAt: new Date().toISOString(),
        status: "pending",
      };

      setSubmissions((prev) => [created, ...prev]);
      setReceipt(created);
      setTitle("");
      setCreatorName("");
      setCreatorHandle("");
      setEmail("");
      setCategory(CATEGORIES[0]);
      setCraftsmanshipNotes("");
      setImageUrl("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to submit concept right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen overflow-x-clip"
      style={
        {
          backgroundColor: privePalette.bg,
          color: privePalette.ink,
          "--flagship-accent": accent,
        } as React.CSSProperties
      }
    >
      {/* Privé Luxury Creator Residency Header */}
      <header
        style={{
          backgroundColor: privePalette.bg,
          borderColor: privePalette.border,
        }}
        className="border-b py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div
            style={{ color: privePalette.accent }}
            className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase sm:tracking-[0.22em]"
          >
            <span className="inline-block h-2 w-2 shrink-0 bg-[var(--flagship-accent)]" />
            <span>
              {priveConfig?.name || "KNITX PRIVÉ"} · CREATOR RESIDENCY · OPEN DESIGN SUBMISSIONS
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-editorial text-[40px] leading-[0.94] font-normal italic tracking-[-0.01em] break-words sm:text-6xl lg:text-[80px]">
            Submit a Silhouette
          </h1>

          <p
            style={{ color: privePalette.muted }}
            className="mt-5 max-w-2xl font-sans text-sm leading-relaxed sm:mt-6 sm:text-base"
          >
            Independent designers and garment makers can pitch original pieces
            for upcoming KNITX Privé editions. Community-selected silhouettes are
            sampled in-house, produced in numbered micro-runs, and credited by
            name.
          </p>
        </div>
      </header>

      {/* Layout-Adaptive Studio Submission Section */}
      <section style={{ backgroundColor: privePalette.bg }} className="py-12 sm:py-20">
        <div
          className={
            config.siteAccess?.pageLayouts?.submit === "focused_single"
              ? "mx-auto max-w-2xl px-5 sm:px-8 space-y-12"
              : "mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-10 px-5 sm:gap-12 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14"
          }
        >
          {/* Left Column (5 Cols): 3-Step Creator Brief + Recent Shortlisted Concepts */}
          <div
            className={
              config.siteAccess?.pageLayouts?.submit === "focused_single"
                ? "order-2"
                : "lg:col-span-5"
            }
          >
            <p
              style={{ color: privePalette.accent }}
              className="font-mono text-[10px] tracking-[0.22em] uppercase"
            >
              03-STEP CREATOR RESIDENCY BRIEF
            </p>

            <ol
              style={{ borderColor: privePalette.border }}
              className="mt-4 border-t border-b"
            >
              {CREATOR_BRIEF_STEPS.map((item) => (
                <li
                  key={item.step}
                  style={{ borderColor: privePalette.border }}
                  className="border-b py-6 last:border-b-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      style={{ color: privePalette.accent }}
                      className="font-mono text-[11px] font-semibold tracking-[0.18em]"
                    >
                      {item.step}
                    </span>
                    <h2 className="font-editorial text-xl italic tracking-[0.01em]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="mt-2 font-sans text-sm font-medium">
                    {item.summary}
                  </p>
                  <p
                    style={{ color: privePalette.muted }}
                    className="mt-1.5 font-sans text-xs leading-relaxed"
                  >
                    {item.detail}
                  </p>
                </li>
              ))}
            </ol>

            {/* Live Recent Shortlisted Concepts */}
            <div className="mt-12">
              <div
                style={{ borderColor: privePalette.border }}
                className="flex items-baseline justify-between gap-4 border-b pb-3.5"
              >
                <p className="font-syne text-xs font-extrabold tracking-[0.14em] uppercase">
                  RECENT SHORTLISTED CONCEPTS
                </p>
                <span
                  style={{ color: privePalette.muted }}
                  className="font-mono text-[10px] tracking-[0.16em] uppercase"
                >
                  {String(submissions.length).padStart(2, "0")} LOGGED
                </span>
              </div>

              <div
                style={{ borderColor: privePalette.border }}
                className="border-b"
              >
                {submissions.map((item) => {
                  const statusMeta = getStatusBadge(item.status);
                  return (
                    <article
                      key={item._id}
                      style={{ borderColor: privePalette.border }}
                      className="border-b py-5 last:border-b-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
                        <span
                          style={{
                            color:
                              statusMeta.tone === "accent"
                                ? privePalette.accent
                                : statusMeta.tone === "ink"
                                  ? privePalette.ink
                                  : privePalette.muted,
                          }}
                          className="font-semibold"
                        >
                          {statusMeta.label}
                        </span>
                        <span style={{ color: privePalette.muted }}>
                          {cleanFlagshipText(item.category)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-editorial text-xl leading-snug italic">
                        {cleanFlagshipText(item.title)}
                      </h3>

                      <p
                        style={{ color: privePalette.muted }}
                        className="mt-1 font-mono text-[10px] tracking-[0.1em] uppercase"
                      >
                        {item.creatorName} · {formatHandle(item.creatorHandle)}
                      </p>

                      <p
                        style={{ color: privePalette.muted }}
                        className="mt-2 font-sans text-xs leading-relaxed"
                      >
                        {cleanFlagshipText(item.craftsmanshipNotes)}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols): Dark Onyx Submission Form */}
          <div className="lg:col-span-7">
            <div
              style={{
                backgroundColor: privePalette.surface,
                borderColor: privePalette.border,
              }}
              className="border p-6 sm:p-10 lg:p-12"
            >
              {receipt ? (
                <div
                  style={{
                    backgroundColor: privePalette.bg,
                    borderColor: privePalette.border,
                  }}
                  className="border p-6 sm:p-10"
                >
                  <div
                    style={{
                      backgroundColor: privePalette.accent,
                      color: privePalette.accentForeground,
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.2em] uppercase"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.25]" />
                    <span>CONCEPT LOGGED</span>
                  </div>

                  <h2 className="mt-5 font-editorial text-3xl leading-[1.02] italic sm:text-4xl">
                    Dossier Received for Studio Review
                  </h2>

                  <p
                    style={{ color: privePalette.muted }}
                    className="mt-3 max-w-lg font-sans text-sm leading-relaxed"
                  >
                    Your silhouette has been prepended to the live curation
                    registry. Shortlisted entries advance directly to the
                    community ballot ahead of sample cutting.
                  </p>

                  <dl
                    style={{ borderColor: privePalette.border }}
                    className="mt-8 border-t border-b"
                  >
                    <div
                      style={{ borderColor: privePalette.border }}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b py-4"
                    >
                      <dt
                        style={{ color: privePalette.muted }}
                        className="font-mono text-[10px] tracking-[0.18em] uppercase"
                      >
                        DESIGN TITLE
                      </dt>
                      <dd className="font-editorial text-lg italic">
                        {cleanFlagshipText(receipt.title)}
                      </dd>
                    </div>
                    <div
                      style={{ borderColor: privePalette.border }}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b py-4"
                    >
                      <dt
                        style={{ color: privePalette.muted }}
                        className="font-mono text-[10px] tracking-[0.18em] uppercase"
                      >
                        CREATOR
                      </dt>
                      <dd className="font-mono text-[11px]">
                        {receipt.creatorName} ·{" "}
                        {formatHandle(receipt.creatorHandle)}
                      </dd>
                    </div>
                    <div
                      style={{ borderColor: privePalette.border }}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b py-4"
                    >
                      <dt
                        style={{ color: privePalette.muted }}
                        className="font-mono text-[10px] tracking-[0.18em] uppercase"
                      >
                        CATEGORY
                      </dt>
                      <dd className="font-mono text-[11px] tracking-[0.12em] uppercase">
                        {receipt.category}
                      </dd>
                    </div>
                    <div
                      style={{ borderColor: privePalette.border }}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b py-4"
                    >
                      <dt
                        style={{ color: privePalette.muted }}
                        className="font-mono text-[10px] tracking-[0.18em] uppercase"
                      >
                        STATUS
                      </dt>
                      <dd
                        style={{ color: privePalette.accent }}
                        className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                      >
                        UNDER REVIEW
                      </dd>
                    </div>
                    {mounted && (
                      <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                        <dt
                          style={{ color: privePalette.muted }}
                          className="font-mono text-[10px] tracking-[0.18em] uppercase"
                        >
                          RECEIPT ID
                        </dt>
                        <dd
                          style={{ color: privePalette.muted }}
                          className="font-mono text-[11px] tracking-[0.12em] uppercase"
                        >
                          {receipt._id}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setReceipt(null)}
                      style={{
                        backgroundColor: privePalette.accent,
                        color: privePalette.accentForeground,
                        borderColor: privePalette.accent,
                      }}
                      className="cursor-pointer border px-6 py-4 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-90"
                    >
                      SUBMIT ANOTHER CONCEPT
                    </button>
                    <Link
                      href="/vote"
                      style={{
                        backgroundColor: privePalette.surface,
                        borderColor: privePalette.border,
                        color: privePalette.ink,
                      }}
                      className="inline-flex items-center justify-center gap-2 border px-6 py-4 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-80"
                    >
                      <span>OPEN BALLOT</span>
                      <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div
                    style={{ borderColor: privePalette.border }}
                    className="border-b pb-6"
                  >
                    <p
                      style={{ color: privePalette.accent }}
                      className="font-mono text-[10px] tracking-[0.22em] uppercase"
                    >
                      SUBMISSION SPEC SHEET · FUTURE EDITIONS
                    </p>
                    <h2 className="mt-2 font-editorial text-2xl italic sm:text-3xl">
                      Garment Concept Form
                    </h2>
                  </div>

                  <div className="mt-8 space-y-7">
                    {/* Design Title */}
                    <div>
                      <label
                        htmlFor="flagship-submit-title"
                        className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                      >
                        DESIGN TITLE{" "}
                        <span className="text-[var(--flagship-accent)]">*</span>
                      </label>
                      <input
                        id="flagship-submit-title"
                        type="text"
                        required
                        suppressHydrationWarning
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Heavyweight Slub Raw-Seam Field Jacket"
                        style={{
                          backgroundColor: privePalette.bg,
                          borderColor: privePalette.border,
                          color: privePalette.ink,
                        }}
                        className="mt-2.5 w-full border px-4 py-3.5 font-sans text-base placeholder:opacity-45 focus:outline-none sm:text-sm"
                      />
                    </div>

                    {/* Creator Name & Handle */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="flagship-submit-name"
                          className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                        >
                          CREATOR NAME{" "}
                          <span className="text-[var(--flagship-accent)]">
                            *
                          </span>
                        </label>
                        <input
                          id="flagship-submit-name"
                          type="text"
                          required
                          suppressHydrationWarning
                          value={creatorName}
                          onChange={(e) => setCreatorName(e.target.value)}
                          placeholder="Full name or studio"
                          style={{
                            backgroundColor: privePalette.bg,
                            borderColor: privePalette.border,
                            color: privePalette.ink,
                          }}
                          className="mt-2.5 w-full border px-4 py-3.5 font-sans text-base placeholder:opacity-45 focus:outline-none sm:text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="flagship-submit-handle"
                          className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                        >
                          INSTAGRAM / PORTFOLIO HANDLE
                        </label>
                        <input
                          id="flagship-submit-handle"
                          type="text"
                          suppressHydrationWarning
                          value={creatorHandle}
                          onChange={(e) => setCreatorHandle(e.target.value)}
                          placeholder="@your.studio"
                          style={{
                            backgroundColor: privePalette.bg,
                            borderColor: privePalette.border,
                            color: privePalette.ink,
                          }}
                          className="mt-2.5 w-full border px-4 py-3.5 font-sans text-base placeholder:opacity-45 focus:outline-none sm:text-sm"
                        />
                      </div>
                    </div>

                    {/* Optional Contact Email */}
                    <div>
                      <label
                        htmlFor="flagship-submit-email"
                        className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                      >
                        CONTACT EMAIL{" "}
                        <span
                          style={{ color: privePalette.muted }}
                          className="font-normal"
                        >
                          (OPTIONAL)
                        </span>
                      </label>
                      <input
                        id="flagship-submit-email"
                        type="email"
                        suppressHydrationWarning
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="studio@yourdomain.com"
                        style={{
                          backgroundColor: privePalette.bg,
                          borderColor: privePalette.border,
                          color: privePalette.ink,
                        }}
                        className="mt-2.5 w-full border px-4 py-3.5 font-sans text-base placeholder:opacity-45 focus:outline-none sm:text-sm"
                      />
                    </div>

                    {/* Category Buttons */}
                    <div>
                      <p className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase">
                        SILHOUETTE CATEGORY
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-3">
                        {CATEGORIES.map((option) => {
                          const selected = category === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              suppressHydrationWarning
                              onClick={() => setCategory(option)}
                              style={
                                selected
                                  ? {
                                      backgroundColor: privePalette.accent,
                                      borderColor: privePalette.accent,
                                      color: privePalette.accentForeground,
                                    }
                                  : {
                                      backgroundColor: privePalette.bg,
                                      borderColor: privePalette.border,
                                      color: privePalette.ink,
                                    }
                              }
                              className="cursor-pointer border px-3.5 py-3 text-left font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-opacity hover:opacity-90"
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Craftsmanship Notes */}
                    <div>
                      <label
                        htmlFor="flagship-submit-notes"
                        className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                      >
                        FABRIC &amp; CRAFTSMANSHIP NOTES{" "}
                        <span className="text-[var(--flagship-accent)]">*</span>
                      </label>
                      <textarea
                        id="flagship-submit-notes"
                        required
                        rows={4}
                        suppressHydrationWarning
                        value={craftsmanshipNotes}
                        onChange={(e) => setCraftsmanshipNotes(e.target.value)}
                        placeholder="Specify textile weight (GSM), weave, embroidery or print method, hardware, silhouette block, and finishing..."
                        style={{
                          backgroundColor: privePalette.bg,
                          borderColor: privePalette.border,
                          color: privePalette.ink,
                        }}
                        className="mt-2.5 w-full resize-y border p-4 font-sans text-base leading-relaxed placeholder:opacity-45 focus:outline-none sm:text-sm"
                      />
                    </div>

                    {/* Optional Image URL with Instant Preview */}
                    <div>
                      <label
                        htmlFor="flagship-submit-image"
                        className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase"
                      >
                        CONCEPT IMAGE URL{" "}
                        <span
                          style={{ color: privePalette.muted }}
                          className="font-normal"
                        >
                          (OPTIONAL)
                        </span>
                      </label>
                      <input
                        id="flagship-submit-image"
                        type="url"
                        suppressHydrationWarning
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://... or /images/..."
                        style={{
                          backgroundColor: privePalette.bg,
                          borderColor: privePalette.border,
                          color: privePalette.ink,
                        }}
                        className="mt-2.5 w-full border px-4 py-3.5 font-mono text-base placeholder:opacity-45 focus:outline-none sm:text-xs"
                      />

                      {showImagePreview && (
                        <div className="mt-4">
                          <p
                            style={{ color: privePalette.muted }}
                            className="font-mono text-[10px] tracking-[0.16em] uppercase"
                          >
                            INSTANT REFERENCE PREVIEW
                          </p>
                          <div
                            style={{
                              backgroundColor: privePalette.bg,
                              borderColor: privePalette.border,
                            }}
                            className="relative mt-2 aspect-[4/3] w-full overflow-hidden border"
                          >
                            {previewFailed ? (
                              <div
                                style={{ color: privePalette.muted }}
                                className="flex h-full w-full items-center justify-center px-6 text-center font-mono text-[10px] tracking-[0.16em] uppercase"
                              >
                                PREVIEW UNAVAILABLE — CHECK IMAGE URL
                              </div>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={safePreviewSrc}
                                alt="Submitted garment concept preview"
                                onError={() => setPreviewFailed(true)}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        style={{
                          borderColor: privePalette.accent,
                          backgroundColor: privePalette.bg,
                          color: privePalette.accent,
                        }}
                        className="border px-4 py-3 font-mono text-[11px]"
                      >
                        {errorMessage}
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        suppressHydrationWarning
                        disabled={isSubmitting}
                        style={{
                          backgroundColor: privePalette.accent,
                          borderColor: privePalette.accent,
                          color: privePalette.accentForeground,
                        }}
                        className="w-full cursor-pointer border px-6 py-4 font-sans text-[11px] font-semibold tracking-[0.22em] uppercase transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
                      >
                        {isSubmitting
                          ? "SUBMITTING CONCEPT..."
                          : "SUBMIT CONCEPT TO STUDIO"}
                      </button>

                      <p
                        style={{ color: privePalette.muted }}
                        className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.06em]"
                      >
                        Creators retain full design credit. Community-selected
                        silhouettes are prototyped by KNITX and issued in
                        strictly numbered runs.
                      </p>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
