"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Check,
  Clock,
  Copy,
  Download,
  Mail,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  buildSuggestionsCsv,
  type CommunityActionType,
  type CommunityCustomerSnapshot,
  type CommunitySuggestion,
} from "@/lib/core-catalog";

interface AnalyticsTabProps {
  adminCode: string;
}

interface AnalyticsTotals {
  totalViews: number;
  uniqueVisitors: number;
  signedInCustomers: number;
  totalLogins: number;
  avgTimeOnSiteSec: number;
}

interface AnalyticsPageRow {
  path: string;
  views: number;
  uniqueVisitors: number;
  totalDurationSec: number;
  avgDurationSec: number;
}

interface AnalyticsApiResponse {
  ok?: boolean;
  totals?: AnalyticsTotals;
  pages?: AnalyticsPageRow[];
  customers?: CommunityCustomerSnapshot[];
  suggestions?: CommunitySuggestion[];
  source?: string;
  error?: string;
}

type SuggestionFilter = "all" | CommunityActionType;

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}m ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function escapeCsvCell(val: string | number): string {
  const raw = String(val ?? "");
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function downloadCsvFile(filename: string, csvText: string) {
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

const FILTER_PILLS: Array<{ id: SuggestionFilter; label: string }> = [
  { id: "all", label: "ALL" },
  { id: "admit_prive", label: "ADMIT TO PRIVÉ" },
  { id: "review_inactive_member", label: "REVIEW INACTIVE MEMBERS" },
  { id: "reengage_browser", label: "RE-ENGAGE BROWSERS" },
  { id: "invite_core_buyer", label: "CORE SUPPORTERS" },
];

export default function AnalyticsTab({ adminCode }: AnalyticsTabProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totals, setTotals] = useState<AnalyticsTotals>({
    totalViews: 0,
    uniqueVisitors: 0,
    signedInCustomers: 0,
    totalLogins: 0,
    avgTimeOnSiteSec: 0,
  });
  const [pages, setPages] = useState<AnalyticsPageRow[]>([]);
  const [customers, setCustomers] = useState<CommunityCustomerSnapshot[]>([]);
  const [suggestions, setSuggestions] = useState<CommunitySuggestion[]>([]);
  const [filter, setFilter] = useState<SuggestionFilter>("all");
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!adminCode) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics", {
        method: "GET",
        cache: "no-store",
        headers: {
          "x-knitx-admin-code": adminCode,
        },
      });
      const data = (await res.json().catch(() => ({}))) as AnalyticsApiResponse;
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to load first-party analytics.");
      } else {
        setTotals(
          data.totals || {
            totalViews: 0,
            uniqueVisitors: 0,
            signedInCustomers: 0,
            totalLogins: 0,
            avgTimeOnSiteSec: 0,
          }
        );
        setPages(Array.isArray(data.pages) ? data.pages : []);
        setCustomers(Array.isArray(data.customers) ? data.customers : []);
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      }
    } catch {
      setError("Network error while loading analytics.");
    } finally {
      setLoading(false);
    }
  }, [adminCode]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const visibleSuggestions = useMemo(() => {
    return suggestions.filter((s) => {
      if (dismissedIds[s.id]) return false;
      if (filter === "all") return true;
      return s.actionType === filter;
    });
  }, [suggestions, dismissedIds, filter]);

  const handleCopyDraft = async (sug: CommunitySuggestion) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      const draftText = `Subject: ${sug.suggestedEmailSubject}\n\n${sug.suggestedEmailBody}`;
      await navigator.clipboard.writeText(draftText);
      setCopiedId(sug.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleExportSuggestionsCsv = () => {
    const csv = buildSuggestionsCsv(visibleSuggestions);
    downloadCsvFile("knitx-community-suggestions.csv", csv);
  };

  const handleExportAnalyticsCsv = () => {
    const headers = [
      "customerKey",
      "visitorId",
      "name",
      "email",
      "priveStatus",
      "loginCount",
      "lastLoginAt",
      "totalViews",
      "totalDurationSec",
      "orderCount",
      "totalSpentInr",
      "lastActiveAt",
      "pages",
    ];
    const rows = [headers.join(",")];
    for (const c of customers) {
      const pageSummary = Object.entries(c.pageBreakdown || {})
        .map(([p, v]) => `${p} (${v.views}v / ${v.durationSec}s)`)
        .join(" | ");
      rows.push(
        [
          escapeCsvCell(c.key),
          escapeCsvCell(c.visitorId),
          escapeCsvCell(c.name || ""),
          escapeCsvCell(c.email || ""),
          escapeCsvCell(c.priveStatus),
          escapeCsvCell(c.loginCount),
          escapeCsvCell(c.lastLoginAt || ""),
          escapeCsvCell(c.totalViews),
          escapeCsvCell(c.totalDurationSec),
          escapeCsvCell(c.orderCount),
          escapeCsvCell(c.totalSpentInr),
          escapeCsvCell(c.lastActiveAt),
          escapeCsvCell(pageSummary),
        ].join(",")
      );
    }
    downloadCsvFile("knitx-first-party-analytics.csv", rows.join("\n"));
  };

  return (
    <div id="kx-admin-analytics" className="space-y-6">
      {/* Header + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-[#000000]" />
          <div>
            <h2 className="font-syne text-[15px] font-extrabold uppercase tracking-tight">
              FIRST-PARTY STOREFRONT ANALYTICS (₹0/MO)
            </h2>
            <p className="text-[12px] text-[#666666]">
              Real page views, time-on-page, signed-in customer logins, and Privé membership suggestions — zero external SaaS trackers.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => void loadAnalytics()}
            disabled={loading}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] hover:border-[#000000] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "REFRESHING..." : "REFRESH"}</span>
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleExportAnalyticsCsv}
            disabled={customers.length === 0}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:opacity-85 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>EXPORT ANALYTICS CSV</span>
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "TOTAL PAGE VIEWS", value: totals.totalViews },
          { label: "UNIQUE VISITORS", value: totals.uniqueVisitors },
          { label: "SIGNED-IN CUSTOMERS", value: totals.signedInCustomers },
          { label: "TOTAL LOGINS", value: totals.totalLogins },
          {
            label: "AVG TIME ON SITE",
            value: formatDuration(totals.avgTimeOnSiteSec),
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
              {kpi.label}
            </span>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#000000]">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* SMART EMAIL & PRIVÉ MEMBERSHIP SUGGESTIONS */}
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] border-t-2 border-t-[#0A0A0A] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#000000]" />
            <div>
              <h3 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                SMART EMAIL &amp; PRIVÉ MEMBERSHIP SUGGESTIONS
              </h3>
              <p className="text-[12px] text-[#666666]">
                Manual review — never auto-removed. Review real engagement &amp; order history with ready-to-send email drafts.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleExportSuggestionsCsv}
            disabled={visibleSuggestions.length === 0}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#0A0A0A] bg-[#0A0A0A] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:opacity-85 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>EXPORT MAILING LIST CSV</span>
          </button>
        </div>

        {/* Segment Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_PILLS.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                suppressHydrationWarning
                onClick={() => setFilter(pill.id)}
                className={`h-8 cursor-pointer rounded-[2px] border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-[#000000] bg-[#000000] text-white"
                    : "border-[#E5E5E7] bg-[#F8F8F9] text-[#555555] hover:border-[#000000]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {visibleSuggestions.length === 0 ? (
          <div className="rounded-[2px] border border-dashed border-[#D4D4D8] bg-[#F8F8F9] px-5 py-8 text-center">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#666666]">
              NO SUGGESTIONS MATCH THIS FILTER YET
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              Suggestions appear automatically as visitors browse pages, submit Privé applications, sign in, or complete orders.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleSuggestions.map((sug) => {
              const mailtoHref = sug.email
                ? `mailto:${encodeURIComponent(sug.email)}?subject=${encodeURIComponent(
                    sug.suggestedEmailSubject
                  )}&body=${encodeURIComponent(sug.suggestedEmailBody)}`
                : undefined;
              return (
                <article
                  key={sug.id}
                  className="flex flex-col justify-between rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-[2px] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${
                          sug.priority === "high"
                            ? "bg-[#000000] text-white"
                            : "border border-[#D4D4D8] bg-white text-[#444444]"
                        }`}
                      >
                        {sug.actionType.replace(/_/g, " ")}
                      </span>
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#666666]">
                        Manual review — never auto-removed
                      </span>
                    </div>

                    <h4 className="mt-2.5 font-syne text-sm font-extrabold uppercase text-[#000000]">
                      {sug.headline}
                    </h4>
                    <p className="mt-1 font-mono text-[10px] text-[#444444]">
                      {sug.email || sug.customerKey} · {sug.metricsSummary}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                      {sug.reason}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5E5E7] pt-3">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => void handleCopyDraft(sug)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#000000] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-white hover:opacity-85"
                    >
                      {copiedId === sug.id ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>DRAFT COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>COPY EMAIL DRAFT</span>
                        </>
                      )}
                    </button>

                    {mailtoHref ? (
                      <a
                        href={mailtoHref}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#E5E5E7] bg-white px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                      >
                        <Mail className="h-3 w-3" />
                        <span>OPEN IN MAIL</span>
                      </a>
                    ) : null}

                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        setDismissedIds((prev) => ({ ...prev, [sug.id]: true }))
                      }
                      className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-[#E5E5E7] bg-white px-2.5 font-mono text-[9px] font-semibold uppercase text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                    >
                      <X className="h-3 w-3" />
                      <span>DISMISS</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Views & Time by Page */}
      <section className="space-y-3 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#E5E5E7] pb-3">
          <Clock className="h-4 w-4 text-[#000000]" />
          <h3 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
            VIEWS &amp; TIME BY PAGE
          </h3>
        </div>

        {pages.length === 0 ? (
          <p className="py-6 text-center font-mono text-xs uppercase tracking-[0.12em] text-[#666666]">
            No storefront page views recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <th className="py-2 pr-3">ROUTE</th>
                  <th className="py-2 px-3">VIEWS</th>
                  <th className="py-2 px-3">UNIQUE VISITORS</th>
                  <th className="py-2 px-3">TOTAL TIME</th>
                  <th className="py-2 pl-3">AVG TIME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7] font-mono text-[11px]">
                {pages.map((p) => (
                  <tr key={p.path}>
                    <td className="py-2.5 pr-3 font-bold text-[#000000]">
                      {p.path}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{p.views}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {p.uniqueVisitors}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {formatDuration(p.totalDurationSec)}
                    </td>
                    <td className="py-2.5 pl-3 tabular-nums">
                      {formatDuration(p.avgDurationSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Customer & Visitor Activity Ledger */}
      <section className="space-y-3 rounded-xl border border-[#E8E8EC] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#E5E5E7] pb-3">
          <Users className="h-4 w-4 text-[#000000]" />
          <h3 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
            CUSTOMER &amp; VISITOR ACTIVITY LEDGER ({customers.length})
          </h3>
        </div>

        {customers.length === 0 ? (
          <p className="py-6 text-center font-mono text-xs uppercase tracking-[0.12em] text-[#666666]">
            Zero visitor activity recorded yet. Real sessions appear as users explore the site or sign in.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  <th className="py-2 pr-3">CUSTOMER / VISITOR</th>
                  <th className="py-2 px-3">ORDERS / SPENT</th>
                  <th className="py-2 px-3">PRIVÉ STATUS</th>
                  <th className="py-2 px-3">LOGINS</th>
                  <th className="py-2 px-3">TIME ON SITE</th>
                  <th className="py-2 px-3">PER-PAGE BREAKDOWN</th>
                  <th className="py-2 pl-3">LAST ACTIVE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7] text-[11px]">
                {customers.map((c) => {
                  const breakdownEntries = Object.entries(c.pageBreakdown || {});
                  return (
                    <tr key={c.key} className="align-top">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#000000]">
                          {c.name || c.email || "Anonymous Visitor"}
                        </div>
                        <div className="font-mono text-[10px] text-[#666666]">
                          {c.email || c.visitorId}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">
                        {c.orderCount} · ₹{c.totalSpentInr.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-[2px] px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                            c.priveStatus === "member"
                              ? "bg-[#000000] text-white"
                              : c.priveStatus === "applied"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-[#F4F4F5] text-[#666666]"
                          }`}
                        >
                          {c.priveStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <div>{c.loginCount}</div>
                        {c.lastLoginAt ? (
                          <div className="text-[9px] text-[#666666]">
                            {new Date(c.lastLoginAt).toLocaleDateString()}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">
                        {formatDuration(c.totalDurationSec)} ({c.totalViews}v)
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {breakdownEntries.length === 0 ? (
                            <span className="font-mono text-[10px] text-[#666666]">
                              —
                            </span>
                          ) : (
                            breakdownEntries.map(([route, info]) => (
                              <span
                                key={route}
                                className="rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-1.5 py-0.5 font-mono text-[9px]"
                              >
                                {route}: {info.views}v · {formatDuration(info.durationSec)}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="py-3 pl-3 font-mono text-[10px] text-[#666666]">
                        {c.lastActiveAt
                          ? new Date(c.lastActiveAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
