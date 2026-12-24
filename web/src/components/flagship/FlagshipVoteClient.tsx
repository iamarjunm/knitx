"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { VoteCandidate } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import {
  cleanFlagshipText,
  getFlagshipCleanImage,
} from "@/lib/flagship-media";

interface FlagshipVoteClientProps {
  initialCandidates: VoteCandidate[];
}

type TierFilter = "all" | "one-of-one" | "small-batch";
type SortOption = "top" | "code";

const STORAGE_KEY = "knitx_flagship_votes";

function formatHandle(handle: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return "@knitx.creator";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export default function FlagshipVoteClient({
  initialCandidates,
}: FlagshipVoteClientProps) {
  const { user } = useAuth();
  const { config } = useStorefrontConfig();

  const [mounted, setMounted] = useState(false);
  const [candidates, setCandidates] =
    useState<VoteCandidate[]>(initialCandidates);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("top");
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "neutral" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setVotedIds(
            parsed.filter((item): item is string => typeof item === "string")
          );
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const priveConfig = config.subBrands?.prive;
  const privePalette = useMemo(
    () => ({
      bg: priveConfig?.palette?.bg || "#070709",
      surface: priveConfig?.palette?.surface || "#111114",
      ink: priveConfig?.palette?.ink || "#F5F0E8",
      muted: priveConfig?.palette?.muted || "#9D9589",
      accent: priveConfig?.palette?.accent || "#C9A96E",
      accentForeground: priveConfig?.palette?.accentForeground || "#070709",
      border: priveConfig?.palette?.border || "#262320",
    }),
    [priveConfig?.palette]
  );

  const accent = privePalette.accent;

  const persistVotes = useCallback((nextIds: string[]) => {
    setVotedIds(nextIds);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const handleVote = useCallback(
    async (candidateId: string) => {
      if (submittingId === candidateId) return;
      if (votedIds.includes(candidateId)) return;

      const previousVotes = votedIds;
      const nextVotes = [...votedIds, candidateId];

      setSubmittingId(candidateId);
      setNotice(null);
      persistVotes(nextVotes);

      setCandidates((prev) =>
        prev.map((item) =>
          item._id === candidateId
            ? { ...item, votesCount: item.votesCount + 1 }
            : item
        )
      );

      try {
        const payload: { candidateId: string; uid?: string } = { candidateId };
        if (mounted && user?.uid) {
          payload.uid = user.uid;
        }

        const response = await fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = (await response.json()) as {
          ok?: boolean;
          votesCount?: number;
          error?: string;
        };

        if (!response.ok || !data.ok) {
          throw new Error(data.error || "Unable to record ballot.");
        }

        if (typeof data.votesCount === "number") {
          setCandidates((prev) =>
            prev.map((item) =>
              item._id === candidateId
                ? { ...item, votesCount: data.votesCount as number }
                : item
            )
          );
        }

        setNotice({
          tone: "neutral",
          text: "Ballot locked in for the upcoming drop cycle.",
        });
      } catch {
        persistVotes(previousVotes);
        setCandidates((prev) =>
          prev.map((item) =>
            item._id === candidateId
              ? { ...item, votesCount: Math.max(0, item.votesCount - 1) }
              : item
          )
        );
        setNotice({
          tone: "error",
          text: "Could not record ballot right now. Please try again.",
        });
      } finally {
        setSubmittingId(null);
      }
    },
    [mounted, persistVotes, submittingId, user, votedIds]
  );

  const rankedCandidates = useMemo(() => {
    return [...candidates].sort((a, b) => {
      if (b.votesCount !== a.votesCount) {
        return b.votesCount - a.votesCount;
      }
      return a.code.localeCompare(b.code);
    });
  }, [candidates]);

  const rankById = useMemo(() => {
    const map = new Map<string, number>();
    rankedCandidates.forEach((candidate, idx) => {
      map.set(candidate._id, idx + 1);
    });
    return map;
  }, [rankedCandidates]);

  const totalBallots = useMemo(
    () => candidates.reduce((sum, item) => sum + item.votesCount, 0),
    [candidates]
  );

  const leadingVotes = useMemo(
    () => Math.max(1, ...candidates.map((item) => item.votesCount)),
    [candidates]
  );

  const visibleCandidates = useMemo(() => {
    const filtered =
      tierFilter === "all"
        ? rankedCandidates
        : rankedCandidates.filter((item) => item.tierSuggestion === tierFilter);

    if (sortBy === "code") {
      return [...filtered].sort((a, b) => a.code.localeCompare(b.code));
    }
    return filtered;
  }, [rankedCandidates, sortBy, tierFilter]);

  const filterOptions: { id: TierFilter; label: string }[] = [
    { id: "all", label: "ALL" },
    { id: "one-of-one", label: "1 OF 1" },
    { id: "small-batch", label: "SMALL BATCH" },
  ];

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
      {/* Privé Luxury Ballot Header */}
      <header
        style={{
          backgroundColor: privePalette.bg,
          borderColor: privePalette.border,
        }}
        className="border-b py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 items-end gap-8 sm:gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div
                style={{ color: privePalette.accent }}
                className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase sm:tracking-[0.22em]"
              >
                <span className="inline-block h-2 w-2 shrink-0 bg-[var(--flagship-accent)]" />
                <span>
                  {priveConfig?.name || "KNITX PRIVÉ"} · COMMUNITY BALLOT · CURATION ROOM
                </span>
              </div>

              <h1 className="mt-4 font-editorial text-[40px] leading-[0.94] font-normal italic tracking-[-0.01em] break-words sm:text-6xl lg:text-[80px]">
                Vote Next Drop
              </h1>

              <p
                style={{ color: privePalette.muted }}
                className="mt-5 max-w-xl font-sans text-sm leading-relaxed sm:mt-6 sm:text-base"
              >
                Collectors decide which shortlisted silhouettes move into
                physical sample cutting. Inspect each concept below and cast
                your vote on the pieces that enter the next Privé edition.
              </p>
            </div>

            {/* Live Tally Board */}
            <aside className="lg:col-span-4">
              <div
                style={{
                  backgroundColor: privePalette.surface,
                  borderColor: privePalette.border,
                }}
                className="border"
              >
                <div
                  style={{ borderColor: privePalette.border }}
                  className="border-b px-5 py-4 sm:px-6 sm:py-5"
                >
                  <p
                    style={{ color: privePalette.muted }}
                    className="font-mono text-[10px] tracking-[0.2em] uppercase"
                  >
                    LIVE TOTAL BALLOTS
                  </p>
                  <p className="mt-2 font-editorial text-4xl leading-none italic sm:text-5xl">
                    {totalBallots.toLocaleString("en-IN")}
                  </p>
                </div>

                <div
                  style={{
                    backgroundColor: privePalette.bg,
                    borderColor: privePalette.border,
                  }}
                  className="grid grid-cols-2 divide-x"
                >
                  <div
                    style={{ borderColor: privePalette.border }}
                    className="px-4 py-3.5 sm:px-6 sm:py-4"
                  >
                    <p
                      style={{ color: privePalette.muted }}
                      className="font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                    >
                      CANDIDATES
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase sm:tracking-[0.14em]">
                      {String(candidates.length).padStart(2, "0")} CONCEPTS
                    </p>
                  </div>
                  <div className="px-4 py-3.5 sm:px-6 sm:py-4">
                    <p
                      style={{ color: privePalette.muted }}
                      className="font-mono text-[10px] tracking-[0.16em] uppercase sm:tracking-[0.18em]"
                    >
                      YOUR VOTES
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--flagship-accent)] uppercase sm:tracking-[0.14em]">
                      {mounted ? String(votedIds.length).padStart(2, "0") : "00"}{" "}
                      CAST
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {/* Filter & Sort Control Bar */}
      <div
        style={{
          backgroundColor: privePalette.surface,
          borderColor: privePalette.border,
        }}
        className="border-b"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-10 sm:py-4 lg:px-14">
          <div
            role="tablist"
            aria-label="Filter concepts by tier"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto"
          >
            {filterOptions.map((option) => {
              const active = tierFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  suppressHydrationWarning
                  onClick={() => setTierFilter(option.id)}
                  style={
                    active
                      ? {
                          backgroundColor: privePalette.accent,
                          borderColor: privePalette.accent,
                          color: privePalette.accentForeground,
                        }
                      : {
                          backgroundColor: privePalette.bg,
                          borderColor: privePalette.border,
                          color: privePalette.muted,
                        }
                  }
                  className="min-h-[40px] shrink-0 cursor-pointer border px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase transition-opacity hover:opacity-90"
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto">
            <span
              style={{ color: privePalette.muted }}
              className="shrink-0 font-mono text-[10px] tracking-[0.18em] uppercase"
            >
              SORT
            </span>
            <div
              style={{
                backgroundColor: privePalette.bg,
                borderColor: privePalette.border,
              }}
              className="inline-flex shrink-0 border"
            >
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSortBy("top")}
                style={
                  sortBy === "top"
                    ? {
                        backgroundColor: privePalette.accent,
                        color: privePalette.accentForeground,
                      }
                    : {
                        backgroundColor: privePalette.bg,
                        color: privePalette.muted,
                      }
                }
                className="min-h-[40px] shrink-0 cursor-pointer px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] whitespace-nowrap uppercase transition-colors"
              >
                TOP VOTED
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSortBy("code")}
                style={
                  sortBy === "code"
                    ? {
                        backgroundColor: privePalette.accent,
                        color: privePalette.accentForeground,
                        borderColor: privePalette.border,
                      }
                    : {
                        backgroundColor: privePalette.bg,
                        color: privePalette.muted,
                        borderColor: privePalette.border,
                      }
                }
                className="min-h-[40px] shrink-0 cursor-pointer border-l px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] whitespace-nowrap uppercase transition-colors"
              >
                CODE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Status Notice */}
      {notice && (
        <div
          role="status"
          style={{
            backgroundColor:
              notice.tone === "error" ? privePalette.surface : privePalette.bg,
            borderColor: privePalette.border,
          }}
          className="border-b px-6 py-3.5 sm:px-10 lg:px-14"
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <p
              style={{
                color:
                  notice.tone === "error"
                    ? privePalette.accent
                    : privePalette.ink,
              }}
              className="font-mono text-[11px] tracking-[0.12em] uppercase"
            >
              {notice.text}
            </p>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setNotice(null)}
              style={{ color: privePalette.muted }}
              className="cursor-pointer font-mono text-[10px] tracking-[0.18em] uppercase hover:opacity-80"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      {/* 3-Column Gallery Lookbook Ballot Grid */}
      <section style={{ backgroundColor: privePalette.bg }} className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          {visibleCandidates.length === 0 ? (
            <div
              style={{
                backgroundColor: privePalette.surface,
                borderColor: privePalette.border,
              }}
              className="border px-8 py-16 text-center"
            >
              <p className="font-editorial text-3xl italic">
                No Concepts in This Tier
              </p>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setTierFilter("all")}
                style={{
                  backgroundColor: privePalette.accent,
                  color: privePalette.accentForeground,
                  borderColor: privePalette.accent,
                }}
                className="mt-6 cursor-pointer border px-6 py-3 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-90"
              >
                SHOW ALL CONCEPTS
              </button>
            </div>
          ) : config.siteAccess?.pageLayouts?.vote === "editorial_list" ? (
            <div
              style={{ borderColor: privePalette.border }}
              className="divide-y border-t border-b"
            >
              {visibleCandidates.map((candidate, idx) => {
                const rank = rankById.get(candidate._id) ?? idx + 1;
                const isVoted = mounted && votedIds.includes(candidate._id);
                const isSubmitting = submittingId === candidate._id;
                const sharePercent =
                  totalBallots > 0
                    ? Math.round((candidate.votesCount / totalBallots) * 100)
                    : 0;
                const barWidth = Math.max(
                  4,
                  Math.round((candidate.votesCount / leadingVotes) * 100)
                );
                return (
                  <article
                    key={candidate._id}
                    style={{ borderColor: privePalette.border }}
                    className="grid grid-cols-1 items-center gap-5 py-5 sm:grid-cols-12"
                  >
                    <div className="flex items-center gap-4 sm:col-span-6">
                      <span
                        style={{ color: rank === 1 ? privePalette.accent : privePalette.muted }}
                        className="w-8 shrink-0 font-editorial text-2xl italic tabular-nums"
                      >
                        {String(rank).padStart(2, "0")}
                      </span>
                      <div
                        style={{ borderColor: privePalette.border, backgroundColor: privePalette.surface }}
                        className="relative h-16 w-12 shrink-0 overflow-hidden border"
                      >
                        <Image
                          src={getFlagshipCleanImage(candidate.imageUrl, idx)}
                          alt={cleanFlagshipText(candidate.title)}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span
                          style={{ color: privePalette.muted }}
                          className="font-mono text-[10px] uppercase tracking-[0.14em]"
                        >
                          {candidate.code} · {formatHandle(candidate.creatorHandle)}
                        </span>
                        <h3 className="truncate font-editorial text-xl italic sm:text-2xl">
                          {cleanFlagshipText(candidate.title)}
                        </h3>
                      </div>
                    </div>
                    <div className="sm:col-span-3">
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                        <span className="tabular-nums font-semibold">
                          {candidate.votesCount} votes
                        </span>
                        <span style={{ color: privePalette.muted }} className="tabular-nums">
                          {sharePercent}%
                        </span>
                      </div>
                      <div
                        style={{ backgroundColor: privePalette.surface }}
                        className="mt-2 h-1.5 w-full overflow-hidden"
                      >
                        <div
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor: rank === 1 ? privePalette.accent : privePalette.ink,
                          }}
                          className="h-full transition-all"
                        />
                      </div>
                    </div>
                    <div className="flex sm:col-span-3 sm:justify-end">
                      <button
                        type="button"
                        suppressHydrationWarning
                        disabled={isVoted || isSubmitting}
                        onClick={() => void handleVote(candidate._id)}
                        style={
                          isVoted
                            ? {
                                borderColor: privePalette.border,
                                backgroundColor: privePalette.surface,
                                color: privePalette.muted,
                              }
                            : {
                                borderColor: privePalette.accent,
                                backgroundColor: privePalette.accent,
                                color: privePalette.accentForeground,
                              }
                        }
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 border px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] disabled:cursor-default"
                      >
                        {isVoted ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Voted</span>
                          </>
                        ) : (
                          <span>{isSubmitting ? "Casting..." : "Cast Vote"}</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {visibleCandidates.map((candidate, idx) => {
                const rank = rankById.get(candidate._id) ?? idx + 1;
                const rankCode = String(rank).padStart(2, "0");
                const isLeading = rank === 1;
                const isVoted = mounted && votedIds.includes(candidate._id);
                const isSubmitting = submittingId === candidate._id;
                const isOneOfOne = candidate.tierSuggestion === "one-of-one";

                const sharePercent =
                  totalBallots > 0
                    ? Math.round((candidate.votesCount / totalBallots) * 100)
                    : 0;
                const barWidth = Math.max(
                  6,
                  Math.round((candidate.votesCount / leadingVotes) * 100)
                );

                const craftSpecs = candidate.craftsmanship
                  .slice(0, 3)
                  .map((spec) => cleanFlagshipText(spec));

                return (
                  <article
                    key={candidate._id}
                    style={{
                      backgroundColor: privePalette.surface,
                      borderColor: privePalette.border,
                    }}
                    className="group flex flex-col border"
                  >
                    {/* Crisp 3:4 Lookbook Frame */}
                    <div
                      style={{
                        backgroundColor: privePalette.bg,
                        borderColor: privePalette.border,
                      }}
                      className="relative aspect-[3/4] w-full overflow-hidden border-b"
                    >
                      <Image
                        src={getFlagshipCleanImage(candidate.imageUrl, idx)}
                        alt={cleanFlagshipText(candidate.title)}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* Spec Plate */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div
                          style={{ borderColor: privePalette.border }}
                          className="flex items-center justify-between gap-2 border-b pb-3 font-mono text-[10px] tracking-[0.16em] uppercase"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              style={{
                                color: isLeading
                                  ? privePalette.accent
                                  : privePalette.ink,
                              }}
                              className="font-semibold"
                            >
                              #{rankCode}
                            </span>
                            <span style={{ color: privePalette.border }}>·</span>
                            <span style={{ color: privePalette.muted }}>
                              {candidate.code}
                            </span>
                          </div>

                          <span
                            style={{
                              color: isOneOfOne
                                ? privePalette.accent
                                : privePalette.muted,
                            }}
                            className="font-semibold"
                          >
                            {isOneOfOne ? "1 OF 1" : "SMALL BATCH"}
                          </span>
                        </div>

                        <h2 className="mt-4 font-editorial text-2xl leading-[1.08] italic">
                          {cleanFlagshipText(candidate.title)}
                        </h2>

                        <p
                          style={{ color: privePalette.muted }}
                          className="mt-1.5 font-mono text-[10px] tracking-[0.12em] uppercase"
                        >
                          {candidate.creatorName} ·{" "}
                          {formatHandle(candidate.creatorHandle)}
                        </p>

                        <p
                          style={{ color: privePalette.muted }}
                          className="mt-3 font-sans text-xs leading-relaxed"
                        >
                          {cleanFlagshipText(candidate.description)}
                        </p>

                        {craftSpecs.length > 0 && (
                          <div className="mt-4 flex flex-wrap items-center gap-1.5">
                            {craftSpecs.map((spec, specIdx) => (
                              <span
                                key={`${candidate._id}-spec-${specIdx}`}
                                style={{
                                  backgroundColor: privePalette.bg,
                                  borderColor: privePalette.border,
                                  color: privePalette.ink,
                                }}
                                className="border px-2.5 py-1 font-mono text-[10px] tracking-[0.04em]"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 3px Progress Meter + Vote Action */}
                      <div
                        style={{ borderColor: privePalette.border }}
                        className="mt-6 border-t pt-4"
                      >
                        <div className="flex items-baseline justify-between font-mono text-[11px] tracking-[0.12em] uppercase">
                          <span className="font-semibold">
                            {candidate.votesCount.toLocaleString("en-IN")} VOTES
                          </span>
                          <span
                            style={{
                              color: isLeading
                                ? privePalette.accent
                                : privePalette.muted,
                            }}
                            className="font-semibold"
                          >
                            {sharePercent}% SHARE
                          </span>
                        </div>

                        <div
                          style={{ backgroundColor: privePalette.bg }}
                          className="mt-2.5 h-[3px] w-full overflow-hidden"
                        >
                          <div
                            className="h-full transition-all duration-500 ease-out"
                            style={{
                              width: `${barWidth}%`,
                              backgroundColor: isLeading
                                ? privePalette.accent
                                : privePalette.ink,
                            }}
                          />
                        </div>

                        <button
                          type="button"
                          suppressHydrationWarning
                          disabled={isVoted || isSubmitting}
                          onClick={() => void handleVote(candidate._id)}
                          style={
                            isVoted
                              ? {
                                  backgroundColor: privePalette.bg,
                                  borderColor: privePalette.accent,
                                  color: privePalette.ink,
                                }
                              : {
                                  backgroundColor: privePalette.accent,
                                  borderColor: privePalette.accent,
                                  color: privePalette.accentForeground,
                                }
                          }
                          className={cn(
                            "mt-5 flex w-full items-center justify-center gap-2 border px-4 py-3.5 font-sans text-[11px] font-semibold tracking-[0.22em] uppercase transition-opacity",
                            isVoted
                              ? "cursor-default"
                              : "cursor-pointer hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
                          )}
                        >
                          {isVoted ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 stroke-[2.25]"
                                style={{ color: privePalette.accent }}
                              />
                              <span>VOTED</span>
                            </>
                          ) : isSubmitting ? (
                            <span>RECORDING...</span>
                          ) : (
                            <span>CAST VOTE</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Creator Residency CTA Strip */}
      <section
        style={{
          backgroundColor: privePalette.surface,
          borderColor: privePalette.border,
        }}
        className="border-t py-14 sm:py-16"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-center lg:px-14">
          <div className="max-w-2xl">
            <p
              style={{ color: privePalette.accent }}
              className="font-mono text-[10px] tracking-[0.22em] uppercase"
            >
              CREATOR RESIDENCY · OPEN GARMENT BRIEF
            </p>
            <h2 className="mt-2.5 font-editorial text-3xl leading-[1.05] italic sm:text-4xl">
              Pitch Your Silhouette for the Next Ballot
            </h2>
            <p
              style={{ color: privePalette.muted }}
              className="mt-2.5 font-sans text-sm leading-relaxed"
            >
              Submit original garment specs for studio review. Top community
              selections enter sample cutting and receive full woven creator
              credit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/submit"
              style={{
                backgroundColor: privePalette.accent,
                color: privePalette.accentForeground,
                borderColor: privePalette.accent,
              }}
              className="inline-flex items-center gap-2.5 border px-7 py-4 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-90"
            >
              <span>SUBMIT A CONCEPT</span>
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
            </Link>
            <Link
              href="/archive"
              style={{
                backgroundColor: privePalette.bg,
                borderColor: privePalette.border,
                color: privePalette.ink,
              }}
              className="inline-flex items-center gap-2.5 border px-7 py-4 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-80"
            >
              <span>EDITIONS CALENDAR</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
