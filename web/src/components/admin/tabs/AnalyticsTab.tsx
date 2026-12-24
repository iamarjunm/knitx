"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Check,
  Clock,
  Copy,
  Download,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  buildLeadsCsv,
  buildSuggestionsCsv,
  type CommunityActionType,
  type CommunityCustomerSnapshot,
  type CommunitySuggestion,
  type LeadRecord,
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
  totalLeads: number;
  comingSoonSignups: number;
  priveApplications: number;
  waitlistCount: number;
  totalOrders: number;
  totalRevenueInr: number;
  leadConversionPct: number;
}

interface LeadBreakdown {
  comingSoon: number;
  priveApplications: number;
  pageGates: number;
  other: number;
}

interface DailySeriesPoint {
  date: string;
  label: string;
  views: number;
  visitors: number;
  leads: number;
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
  totals?: Partial<AnalyticsTotals>;
  leadBreakdown?: LeadBreakdown;
  dailySeries?: DailySeriesPoint[];
  leads?: LeadRecord[];
  pages?: AnalyticsPageRow[];
  customers?: CommunityCustomerSnapshot[];
  suggestions?: CommunitySuggestion[];
  source?: string;
  error?: string;
}

type SuggestionFilter = "all" | CommunityActionType;
type LeadFilter = "all" | "site_gate" | "prive_application" | "page_gates";

const EMPTY_TOTALS: AnalyticsTotals = {
  totalViews: 0,
  uniqueVisitors: 0,
  signedInCustomers: 0,
  totalLogins: 0,
  avgTimeOnSiteSec: 0,
  totalLeads: 0,
  comingSoonSignups: 0,
  priveApplications: 0,
  waitlistCount: 0,
  totalOrders: 0,
  totalRevenueInr: 0,
  leadConversionPct: 0,
};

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

function formatSourceLabel(source: string): string {
  const s = (source || "").toLowerCase();
  if (s === "site_gate") return "Coming Soon";
  if (s === "prive_application") return "Privé Apply";
  if (s.startsWith("page_")) return `${s.replace("page_", "")} Gate`;
  return source || "Capture";
}

const FILTER_PILLS: Array<{ id: SuggestionFilter; label: string }> = [
  { id: "all", label: "ALL" },
  { id: "admit_prive", label: "ADMIT TO PRIVÉ" },
  { id: "review_inactive_member", label: "REVIEW INACTIVE" },
  { id: "reengage_browser", label: "RE-ENGAGE" },
  { id: "invite_core_buyer", label: "CORE SUPPORTERS" },
];

export default function AnalyticsTab({ adminCode }: AnalyticsTabProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totals, setTotals] = useState<AnalyticsTotals>(EMPTY_TOTALS);
  const [leadBreakdown, setLeadBreakdown] = useState<LeadBreakdown>({
    comingSoon: 0,
    priveApplications: 0,
    pageGates: 0,
    other: 0,
  });
  const [dailySeries, setDailySeries] = useState<DailySeriesPoint[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [pages, setPages] = useState<AnalyticsPageRow[]>([]);
  const [customers, setCustomers] = useState<CommunityCustomerSnapshot[]>([]);
  const [suggestions, setSuggestions] = useState<CommunitySuggestion[]>([]);
  const [filter, setFilter] = useState<SuggestionFilter>("all");
  const [leadFilter, setLeadFilter] = useState<LeadFilter>("all");
  const [leadQuery, setLeadQuery] = useState("");
  const [customerQuery, setCustomerQuery] = useState("");
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAllEmails, setCopiedAllEmails] = useState(false);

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
        setTotals({ ...EMPTY_TOTALS, ...(data.totals || {}) });
        setLeadBreakdown(
          data.leadBreakdown || {
            comingSoon: 0,
            priveApplications: 0,
            pageGates: 0,
            other: 0,
          }
        );
        setDailySeries(Array.isArray(data.dailySeries) ? data.dailySeries : []);
        setLeads(Array.isArray(data.leads) ? data.leads : []);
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

  const filteredLeads = useMemo(() => {
    const q = leadQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      const src = (lead.source || "site_gate").toLowerCase();
      if (leadFilter === "site_gate" && src !== "site_gate") return false;
      if (
        leadFilter === "prive_application" &&
        src !== "prive_application" &&
        lead.pageKey !== "prive"
      ) {
        return false;
      }
      if (leadFilter === "page_gates" && !src.startsWith("page_")) return false;
      if (!q) return true;
      return (
        lead.email.toLowerCase().includes(q) ||
        (lead.name || "").toLowerCase().includes(q) ||
        (lead.rewardCode || "").toLowerCase().includes(q) ||
        src.includes(q)
      );
    });
  }, [leads, leadFilter, leadQuery]);

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.email || "").toLowerCase().includes(q) ||
        (c.name || "").toLowerCase().includes(q) ||
        c.visitorId.toLowerCase().includes(q) ||
        c.priveStatus.toLowerCase().includes(q)
    );
  }, [customers, customerQuery]);

  const visibleSuggestions = useMemo(() => {
    return suggestions.filter((s) => {
      if (dismissedIds[s.id]) return false;
      if (filter === "all") return true;
      return s.actionType === filter;
    });
  }, [suggestions, dismissedIds, filter]);

  const maxDailyValue = useMemo(() => {
    return Math.max(
      1,
      ...dailySeries.map((d) => Math.max(d.views, d.leads))
    );
  }, [dailySeries]);

  const maxPageViews = useMemo(() => {
    return Math.max(1, ...pages.map((p) => p.views));
  }, [pages]);

  const totalLeadsSum = Math.max(1, totals.totalLeads);
  const funnelMax = Math.max(
    1,
    totals.uniqueVisitors,
    totals.totalLeads,
    totals.waitlistCount,
    totals.totalOrders
  );

  const handleCopyAllEmails = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    const uniqueEmails = Array.from(
      new Set(filteredLeads.map((l) => l.email.trim().toLowerCase()).filter(Boolean))
    );
    if (uniqueEmails.length === 0) return;
    try {
      await navigator.clipboard.writeText(uniqueEmails.join(", "));
      setCopiedAllEmails(true);
      window.setTimeout(() => setCopiedAllEmails(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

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

  const handleExportLeadsCsv = () => {
    const csv = buildLeadsCsv(filteredLeads);
    downloadCsvFile("knitx-coming-soon-emails.csv", csv);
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
          <Activity className="h-4 w-4 text-[#111114]" />
          <div>
            <h2 className="text-sm font-semibold text-[#111114]">
              Audience, Coming Soon Leads &amp; Storefront Analytics (₹0/mo)
            </h2>
            <p className="text-xs text-[#6B6B73]">
              Live page views, session time, Coming Soon email list, conversion funnel, and Privé membership suggestions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => void loadAnalytics()}
            disabled={loading}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleExportAnalyticsCsv}
            disabled={customers.length === 0}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#111114] px-3.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Analytics CSV</span>
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      {/* 8-Card Executive KPI Grid */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="rounded-xl border border-[#111114] bg-[#111114] p-4 text-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between text-[11px] font-medium text-white/70">
            <span>Coming Soon Signups</span>
            <Inbox className="h-3.5 w-3.5 text-white/70" />
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums">
            {totals.totalLeads}
          </div>
          <div className="mt-1 text-[11px] text-white/60">
            {totals.comingSoonSignups} site gate · {totals.priveApplications} Privé
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#6B6B73]">
            <span>Email Conversion Rate</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#8E8E96]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#111114]">
            {totals.leadConversionPct}%
          </div>
          <div className="mt-1 text-[11px] text-[#6B6B73]">
            Visitors → email captured
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Total Page Views
          </span>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#111114]">
            {totals.totalViews}
          </div>
          <div className="mt-1 text-[11px] text-[#6B6B73]">
            {totals.uniqueVisitors} unique visitors
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Avg Time on Site
          </span>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#111114]">
            {formatDuration(totals.avgTimeOnSiteSec)}
          </div>
          <div className="mt-1 text-[11px] text-[#6B6B73]">
            {totals.signedInCustomers} signed in · {totals.totalLogins} logins
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Waitlist Members
          </span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111114]">
            {totals.waitlistCount}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Privé Applications
          </span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111114]">
            {totals.priveApplications}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Confirmed Orders
          </span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111114]">
            {totals.totalOrders}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8EC] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-medium text-[#6B6B73]">
            Confirmed Revenue
          </span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111114]">
            ₹{Math.round(totals.totalRevenueInr).toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* 7-Day Activity Trend + Funnel & Lead Sources */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E8E8EC] bg-white p-5 lg:col-span-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between border-b border-[#ECECF0] pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#111114]" />
              <h3 className="text-sm font-semibold text-[#111114]">
                Last 7 Days: Traffic &amp; Email Signups
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-medium text-[#6B6B73]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-[#111114]" /> Views
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-emerald-600" /> Emails
              </span>
            </div>
          </div>

          <div className="mt-5 grid h-44 grid-cols-7 items-end gap-2.5 sm:gap-4">
            {dailySeries.map((day) => {
              const viewsH = Math.max(4, Math.round((day.views / maxDailyValue) * 100));
              const leadsH = day.leads > 0 ? Math.max(8, Math.round((day.leads / maxDailyValue) * 100)) : 2;
              return (
                <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                  <div className="flex h-full w-full items-end justify-center gap-1">
                    <div
                      title={`${day.label}: ${day.views} views`}
                      style={{ height: `${viewsH}%` }}
                      className="w-3 rounded-t bg-[#111114] transition-all sm:w-4"
                    />
                    <div
                      title={`${day.label}: ${day.leads} email signups`}
                      style={{ height: `${leadsH}%` }}
                      className={`w-3 rounded-t transition-all sm:w-4 ${
                        day.leads > 0 ? "bg-emerald-600" : "bg-[#ECECF0]"
                      }`}
                    />
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-[9.5px] font-medium text-[#111114]">
                      {day.label}
                    </div>
                    <div className="font-mono text-[8.5px] text-[#8E8E96] tabular-nums">
                      {day.views}v · {day.leads}e
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-5 rounded-xl border border-[#E8E8EC] bg-white p-5 lg:col-span-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div>
            <h3 className="border-b border-[#ECECF0] pb-3 text-sm font-semibold text-[#111114]">
              Conversion Funnel
            </h3>
            <div className="mt-4 space-y-3">
              {[
                { label: "Unique Visitors", count: totals.uniqueVisitors, color: "bg-[#111114]" },
                { label: "Emails Captured", count: totals.totalLeads, color: "bg-emerald-600" },
                { label: "Waitlist / Privé", count: totals.waitlistCount + totals.priveApplications, color: "bg-amber-500" },
                { label: "Confirmed Orders", count: totals.totalOrders, color: "bg-indigo-600" },
              ].map((step) => {
                const pct = Math.max(step.count > 0 ? 6 : 0, Math.round((step.count / funnelMax) * 100));
                return (
                  <div key={step.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#3F3F46]">{step.label}</span>
                      <span className="font-mono font-semibold tabular-nums text-[#111114]">
                        {step.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4F4F6]">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all ${step.color}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#ECECF0] pt-4">
            <div className="mb-2.5 text-xs font-semibold text-[#111114]">
              Lead Source Breakdown
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: "Coming Soon Gate", value: leadBreakdown.comingSoon },
                { label: "Privé Applications", value: leadBreakdown.priveApplications },
                { label: "Page Gates", value: leadBreakdown.pageGates },
                { label: "Other Sources", value: leadBreakdown.other },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-[#ECECF0] bg-[#FAFAFB] px-3 py-2"
                >
                  <span className="truncate text-[11px] text-[#55555C]">{item.label}</span>
                  <span className="ml-2 font-mono text-xs font-semibold tabular-nums text-[#111114]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F6] flex">
              <div
                style={{ width: `${(leadBreakdown.comingSoon / totalLeadsSum) * 100}%` }}
                className="h-full bg-[#111114]"
              />
              <div
                style={{ width: `${(leadBreakdown.priveApplications / totalLeadsSum) * 100}%` }}
                className="h-full bg-amber-500"
              />
              <div
                style={{ width: `${(leadBreakdown.pageGates / totalLeadsSum) * 100}%` }}
                className="h-full bg-emerald-600"
              />
            </div>
          </div>
        </section>
      </div>

      {/* DEDICATED LIVE COMING SOON & CAPTURED EMAIL LIST */}
      <section
        id="kx-admin-captured-emails"
        className="space-y-4 rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECECF0] pb-4">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 text-[#111114]" />
            <div>
              <h3 className="text-sm font-semibold text-[#111114]">
                Coming Soon &amp; Captured Email List ({filteredLeads.length})
              </h3>
              <p className="text-xs text-[#6B6B73]">
                Every email submitted on Coming Soon, Privé Apply, or page gates — persisted to Sanity <code className="rounded bg-[#F4F4F6] px-1 py-0.5 font-mono text-[10px]">leadCapture</code>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => void handleCopyAllEmails()}
              disabled={filteredLeads.length === 0}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114] disabled:opacity-40"
            >
              {copiedAllEmails ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Copied All</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#6B6B73]" />
                  <span>Copy All Emails</span>
                </>
              )}
            </button>
            <button
              type="button"
              suppressHydrationWarning
              onClick={handleExportLeadsCsv}
              disabled={filteredLeads.length === 0}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#111114] px-3.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Leads CSV</span>
            </button>
          </div>
        </div>

        {/* Search + Source Filter Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `All (${leads.length})` },
                { id: "site_gate", label: `Coming Soon (${leadBreakdown.comingSoon})` },
                { id: "prive_application", label: `Privé Apply (${leadBreakdown.priveApplications})` },
                { id: "page_gates", label: `Page Gates (${leadBreakdown.pageGates})` },
              ] as const
            ).map((pill) => {
              const active = leadFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setLeadFilter(pill.id)}
                  className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#111114] bg-[#111114] text-white"
                      : "border-[#E8E8EC] bg-[#FAFAFB] text-[#55555C] hover:border-[#111114]/40"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E96]" />
            <input
              type="text"
              suppressHydrationWarning
              value={leadQuery}
              onChange={(e) => setLeadQuery(e.target.value)}
              placeholder="Search email, name, code..."
              className="h-8 w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] pr-3 pl-8 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {filteredLeads.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4D4D8] bg-[#FAFAFB] px-5 py-10 text-center">
            <p className="text-xs font-medium text-[#55555C]">
              No emails captured matching this filter yet.
            </p>
            <p className="mt-1 text-[11px] text-[#8E8E96]">
              When visitors submit their email on the Coming Soon page or Privé gate, they appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECECF0] font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6B73]">
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 px-3">Name / Handle</th>
                  <th className="py-2 px-3">Source</th>
                  <th className="py-2 px-3">Page</th>
                  <th className="py-2 px-3">Code</th>
                  <th className="py-2 pl-3 text-right">Captured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF0]">
                {filteredLeads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-[#FAFAFB]">
                    <td className="py-2.5 pr-3 font-medium text-[#111114]">
                      {lead.email}
                    </td>
                    <td className="py-2.5 px-3 text-[#55555C]">
                      {lead.name || "—"}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          lead.source === "prive_application"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-[#F4F4F6] text-[#111114]"
                        }`}
                      >
                        {formatSourceLabel(lead.source)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10.5px] uppercase text-[#6B6B73]">
                      {lead.pageKey || "—"}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10.5px] text-[#111114]">
                      {lead.rewardCode || "—"}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-[10.5px] text-[#6B6B73]">
                      {lead.createdAt
                        ? new Date(lead.createdAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SMART EMAIL & PRIVÉ MEMBERSHIP SUGGESTIONS */}
      <section className="space-y-4 rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECF0] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#111114]" />
            <div>
              <h3 className="text-sm font-semibold text-[#111114]">
                Smart Email &amp; Privé Membership Suggestions
              </h3>
              <p className="text-xs text-[#6B6B73]">
                Manual review — never auto-removed. Ready-to-send email drafts based on real activity and orders.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleExportSuggestionsCsv}
            disabled={visibleSuggestions.length === 0}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Suggestions CSV</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_PILLS.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                suppressHydrationWarning
                onClick={() => setFilter(pill.id)}
                className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#111114] bg-[#111114] text-white"
                    : "border-[#E8E8EC] bg-[#FAFAFB] text-[#55555C] hover:border-[#111114]/40"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {visibleSuggestions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4D4D8] bg-[#FAFAFB] px-5 py-8 text-center">
            <p className="text-xs font-medium text-[#55555C]">
              No suggestions match this filter yet.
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
                  className="flex flex-col justify-between rounded-xl border border-[#ECECF0] bg-[#FAFAFB] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase ${
                          sug.priority === "high"
                            ? "bg-[#111114] text-white"
                            : "border border-[#D4D4D8] bg-white text-[#444444]"
                        }`}
                      >
                        {sug.actionType.replace(/_/g, " ")}
                      </span>
                      <span className="text-[10px] text-[#6B6B73]">
                        Manual review
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-[#111114]">
                      {sug.headline}
                    </h4>
                    <p className="mt-0.5 font-mono text-[10px] text-[#55555C]">
                      {sug.email || sug.customerKey} · {sug.metricsSummary}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B6B73]">
                      {sug.reason}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ECECF0] pt-3">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => void handleCopyDraft(sug)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#111114] px-3 text-[11px] font-medium text-white hover:opacity-90"
                    >
                      {copiedId === sug.id ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy Draft</span>
                        </>
                      )}
                    </button>

                    {mailtoHref ? (
                      <a
                        href={mailtoHref}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-white px-3 text-[11px] font-medium text-[#111114] hover:border-[#111114]"
                      >
                        <Mail className="h-3 w-3" />
                        <span>Open in Mail</span>
                      </a>
                    ) : null}

                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() =>
                        setDismissedIds((prev) => ({ ...prev, [sug.id]: true }))
                      }
                      className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#E8E8EC] bg-white px-2.5 text-[11px] text-[#6B6B73] hover:border-[#111114] hover:text-[#111114]"
                    >
                      <X className="h-3 w-3" />
                      <span>Dismiss</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Views & Time by Page */}
      <section className="space-y-3 rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#ECECF0] pb-3">
          <Clock className="h-4 w-4 text-[#111114]" />
          <h3 className="text-sm font-semibold text-[#111114]">
            Views &amp; Time by Page
          </h3>
        </div>

        {pages.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#6B6B73]">
            No storefront page views recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECECF0] font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6B73]">
                  <th className="py-2 pr-3">Route</th>
                  <th className="py-2 px-3">Share</th>
                  <th className="py-2 px-3">Views</th>
                  <th className="py-2 px-3">Unique</th>
                  <th className="py-2 px-3">Total Time</th>
                  <th className="py-2 pl-3 text-right">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF0] font-mono text-[11px]">
                {pages.map((p) => (
                  <tr key={p.path}>
                    <td className="py-2.5 pr-3 font-bold text-[#111114]">
                      {p.path}
                    </td>
                    <td className="py-2.5 px-3 w-36">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F6]">
                        <div
                          style={{ width: `${Math.max(4, Math.round((p.views / maxPageViews) * 100))}%` }}
                          className="h-full rounded-full bg-[#111114]"
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{p.views}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {p.uniqueVisitors}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {formatDuration(p.totalDurationSec)}
                    </td>
                    <td className="py-2.5 pl-3 text-right tabular-nums">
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
      <section className="space-y-3 rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECF0] pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#111114]" />
            <h3 className="text-sm font-semibold text-[#111114]">
              Customer &amp; Visitor Activity Ledger ({filteredCustomers.length})
            </h3>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E96]" />
            <input
              type="text"
              suppressHydrationWarning
              value={customerQuery}
              onChange={(e) => setCustomerQuery(e.target.value)}
              placeholder="Filter visitors..."
              className="h-8 w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] pr-3 pl-8 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#6B6B73]">
            Zero visitor activity recorded yet. Real sessions appear as users explore the site or sign in.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECECF0] font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6B73]">
                  <th className="py-2 pr-3">Customer / Visitor</th>
                  <th className="py-2 px-3">Orders / Spent</th>
                  <th className="py-2 px-3">Privé Status</th>
                  <th className="py-2 px-3">Logins</th>
                  <th className="py-2 px-3">Time on Site</th>
                  <th className="py-2 px-3">Pages</th>
                  <th className="py-2 pl-3 text-right">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF0] text-[11px]">
                {filteredCustomers.map((c) => {
                  const breakdownEntries = Object.entries(c.pageBreakdown || {});
                  return (
                    <tr key={c.key} className="align-top hover:bg-[#FAFAFB]">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#111114]">
                          {c.name || c.email || "Anonymous Visitor"}
                        </div>
                        <div className="font-mono text-[10px] text-[#6B6B73]">
                          {c.email || c.visitorId}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">
                        {c.orderCount} · ₹{c.totalSpentInr.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                            c.priveStatus === "member"
                              ? "bg-[#111114] text-white"
                              : c.priveStatus === "applied"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-[#F4F4F6] text-[#6B6B73]"
                          }`}
                        >
                          {c.priveStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <div>{c.loginCount}</div>
                        {c.lastLoginAt ? (
                          <div className="text-[9px] text-[#8E8E96]">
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
                            <span className="font-mono text-[10px] text-[#8E8E96]">
                              —
                            </span>
                          ) : (
                            breakdownEntries.map(([route, info]) => (
                              <span
                                key={route}
                                className="rounded border border-[#ECECF0] bg-[#FAFAFB] px-1.5 py-0.5 font-mono text-[9px]"
                              >
                                {route}: {info.views}v · {formatDuration(info.durationSec)}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="py-3 pl-3 text-right font-mono text-[10px] text-[#6B6B73]">
                        {c.lastActiveAt
                          ? new Date(c.lastActiveAt).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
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
