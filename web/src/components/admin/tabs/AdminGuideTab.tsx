"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Globe,
  Layers,
  Lock,
  Palette,
  Rocket,
  ShieldCheck,
  Shirt,
  Sparkles,
  Terminal,
} from "lucide-react";
import { AdminCard, AdminSectionHeader } from "@/components/admin/AdminUi";
import {
  DEFAULT_LAUNCH_SEQUENCE,
  DEFAULT_PREVIEW_ACCESS,
  DEFAULT_SUB_BRANDS_CONFIG,
  type LaunchPhaseId,
  type StorefrontConfig,
} from "@/lib/core-catalog";

export type GuideTargetTab =
  | "overview"
  | "pages"
  | "design"
  | "catalog"
  | "orders"
  | "audience"
  | "guide";

interface AdminGuideTabProps {
  draft: StorefrontConfig;
  integrations?: {
    sanity?: {
      configured: boolean;
      hasWriteToken: boolean;
      projectId: string;
      dataset: string;
    };
    firebase?: { configured: boolean };
    razorpay?: { configured: boolean };
  } | null;
  onNavigateTab: (tab: GuideTargetTab, subTab?: string) => void;
}

const PHASE_PLAYBOOK_GUIDE: Record<
  LaunchPhaseId,
  {
    step: string;
    whatPublicSees: string;
    whatToDo: string;
  }
> = {
  phase_1_coming_soon: {
    step: "01",
    whatPublicSees:
      "Full-screen single-viewport Coming Soon showcase for KNITX Core & KNITX Privé, optional countdown, Watch Campaign Film modal, Spin Launch Wheel offer modal, and Founding Pass signup (zero navbar/footer).",
    whatToDo:
      "Set your target launch date & Spin Launch Wheel in Pages & Gates -> 5-Phase Launch Sequence, then use Secret Preview URL (/?preview=CODE) to QA Core & Privé safely.",
  },
  phase_2_core_preorder: {
    step: "02",
    whatPublicSees:
      "KNITX House (/, /atelier) and KNITX Core (/core) open in Pre-Order mode with Founding Batch progress bar, ship dates, and Summer/Winter/Forever filters while Privé stays sealed.",
    whatToDo:
      "Update Pre-Order batch cap, ship date, and Global GSM inside Core Catalog, then collect early orders tagged automatically as preorder.",
  },
  phase_3_core_live: {
    step: "03",
    whatPublicSees:
      "KNITX Core runs as a standard in-stock storefront across Summer Tees/Caps, Forever Socks, and Heavyweight Hoodies/Joggers while Privé remains gated.",
    whatToDo:
      "Manage inventory, seasonal releases, Complete-the-Set bundle pricing, and offer perks in Core Catalog & Offers & Leads.",
  },
  phase_4_prive_glimpses: {
    step: "04",
    whatPublicSees:
      "KNITX Privé (/prive, /drops) reveals Handmade Atelier Glimpses with cursor spotlight previews, Notify When Unveiled triggers, and Privé Community Applications.",
    whatToDo:
      "Review Privé applicants and Smart Email & Membership Suggestions inside Analytics, copy personalized email drafts, and admit selected members manually.",
  },
  phase_5_prive_live: {
    step: "05",
    whatPublicSees:
      "Both KNITX Core and the full KNITX Privé ecosystem (/prive, /drops, /archive, /vote, /submit) are live together with obsidian & champagne-gold navigation.",
    whatToDo:
      "Monitor cut-to-order stages in Orders & Atelier, moderate creator submissions in Vote & Submit, and track real member engagement in Analytics.",
  },
};

const QUICK_WORKFLOWS: Array<{
  title: string;
  summary: string;
  actionLabel: string;
  targetTab: GuideTargetTab;
  targetSubTab?: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    title: "Change Global Fabric & GSM",
    summary:
      "Edit Global Fabric & GSM Range once in Core Wardrobe to update the Coming Soon showcase, Homepage sections, Core storefront, Footer, and Campaign Film.",
    actionLabel: "Open Core Wardrobe",
    targetTab: "catalog",
    targetSubTab: "core",
    icon: Shirt,
  },
  {
    title: "Switch Core Pre-Order Batch",
    summary:
      "Toggle Core Order Mode between In-Stock and Pre-Order, set Estimated Ship Date & Batch Cap, or override per-garment season & stock status.",
    actionLabel: "Open Core Wardrobe",
    targetTab: "catalog",
    targetSubTab: "core",
    icon: Layers,
  },
  {
    title: "Lock or Unlock Whole Site / Houses",
    summary:
      "Use the header Whole-Site Gate switch or Launch & Gates to lock the entire storefront, gate KNITX Core alone, or switch Privé between Sealed, Glimpses, and Live.",
    actionLabel: "Open Launch & Gates",
    targetTab: "pages",
    targetSubTab: "launch",
    icon: Lock,
  },
  {
    title: "Preview While Public Sees Coming Soon",
    summary:
      "Copy your secret /?preview=CODE link or whitelist tester emails in Launch & Gates to QA Phases 1–5 live via the floating Founder Preview bar.",
    actionLabel: "Open Preview & Access",
    targetTab: "pages",
    targetSubTab: "preview",
    icon: Eye,
  },
  {
    title: "Review Privé Applicants & Smart Emails",
    summary:
      "Inspect real page views, logins, time-on-page, orders, and ready-to-send email drafts (manual review only — never auto-removed) with 1-click CSV exports.",
    actionLabel: "Open Insights",
    targetTab: "audience",
    targetSubTab: "analytics",
    icon: Sparkles,
  },
  {
    title: "Themes, Homepage Builder & Trailers",
    summary:
      "Swap seasonal Theme DNA presets, reorder 23 modular Homepage blocks, pick from 5 Drop Card styles, and render 5-cut 16:9 / 9:16 / 1:1 campaign films.",
    actionLabel: "Open Design Studio",
    targetTab: "design",
    targetSubTab: "homepage",
    icon: Palette,
  },
];

const TAB_DIRECTORY: Array<{
  id: GuideTargetTab;
  subTab?: string;
  name: string;
  description: string;
}> = [
  {
    id: "overview",
    name: "Overview",
    description:
      "Executive launch posture, 5-step launch stepper, live revenue & audience metrics, and integration health.",
  },
  {
    id: "pages",
    subTab: "launch",
    name: "Launch & Gates",
    description:
      "Whole-Site Coming Soon gate, 5-Phase Launch Sequence, Two Houses controls, and Founder Secret Preview.",
  },
  {
    id: "design",
    subTab: "homepage",
    name: "Design Studio · Homepage",
    description:
      "Reorder, enable, or hide modular homepage blocks and select Drop Card editorial styles.",
  },
  {
    id: "design",
    subTab: "brand",
    name: "Design Studio · Brand & Themes",
    description:
      "Brand copy, hero controls, Theme DNA presets, typography, ambient textures, and navigation placement.",
  },
  {
    id: "design",
    subTab: "film",
    name: "Design Studio · Campaign Film",
    description:
      "Render 5-cut 16:9, 9:16, and 1:1 WebM trailers synced directly to your active GSM and palette.",
  },
  {
    id: "catalog",
    subTab: "core",
    name: "Catalog · Core Wardrobe",
    description:
      "Global GSM label, Pre-Order controls, active colorway palette, collections, Set Builder & per-garment seasons.",
  },
  {
    id: "catalog",
    subTab: "drops",
    name: "Catalog · Drops & Privé",
    description:
      "Privé drop campaign metadata, 1-of-1 and small-batch piece stock & mystery veil toggles.",
  },
  {
    id: "orders",
    name: "Orders",
    description:
      "Real Razorpay orders (tagged In-Stock vs Pre-Order) and 5-stage atelier fulfillment tracker.",
  },
  {
    id: "audience",
    subTab: "analytics",
    name: "Audience · Insights & CRM",
    description:
      "First-party page views, customer time-on-page, Privé membership suggestions & CSV exports.",
  },
  {
    id: "audience",
    subTab: "waitlist",
    name: "Audience · Waitlist & Offers",
    description:
      "Real collector waitlist queue, admission status controls, promo banner, offer game & captured email leads.",
  },
  {
    id: "audience",
    subTab: "ballot",
    name: "Audience · Ballot & Residency",
    description:
      "Community ballot standings and creator residency moderation queue.",
  },
];

const CLI_COMMANDS = [
  {
    id: "schema",
    label: "Deploy Sanity Schema",
    cmd: "npx pnpm --dir studio exec sanity schema deploy",
  },
  {
    id: "seed",
    label: "Seed Initial Sanity Docs",
    cmd: "npx pnpm --dir studio run seed",
  },
  {
    id: "dev",
    label: "Run Local Storefront Dev Server",
    cmd: "npx pnpm --dir web dev",
  },
] as const;

export default function AdminGuideTab({
  draft,
  integrations,
  onNavigateTab,
}: AdminGuideTabProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const launchSequence = draft.launchSequence || DEFAULT_LAUNCH_SEQUENCE;
  const previewAccess = draft.previewAccess || DEFAULT_PREVIEW_ACCESS;
  const subBrands = draft.subBrands || DEFAULT_SUB_BRANDS_CONFIG;
  const gsmRangeLabel = draft.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const coreOrderMode = draft.coreStore?.orderMode || "in_stock";
  const priveGlimpseMode = subBrands.prive?.glimpseMode || "sealed";
  const previewCode = (previewAccess.previewCode || "KNITX-PREVIEW").trim();

  const handleCopyText = async (id: string, value: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const handleCopyPreviewUrl = () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://knitx.in";
    const url = `${origin}/?preview=${encodeURIComponent(previewCode)}`;
    void handleCopyText("preview_url", url);
  };

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div id="kx-admin-guide" className="space-y-6">
      {/* 1. Hero Header + Quick-Jump Section Pills */}
      <AdminCard className="border-t-2 border-t-[#0A0A0A]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F6] text-[#111114]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#6B6B73]">
                Founder Playbook
              </span>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#111114]">
                KNITX Operating Guide &amp; Launch Playbook
              </h2>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#6B6B73]">
                Live status across KNITX House, KNITX Core, and KNITX Privé, plus direct one-click shortcuts to launch phases, GSM controls, founder preview links, and deployment commands.
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleCopyPreviewUrl}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-[#0A0A0A] px-4 text-xs font-medium text-white transition-opacity hover:opacity-85"
          >
            {copiedId === "preview_url" ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#C9A96E]" />
                <span>Preview URL Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Secret Preview URL</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#ECECF0] pt-4">
          {[
            { id: "guide-status", label: "Live Status" },
            { id: "guide-playbook", label: "5-Phase Playbook" },
            { id: "guide-workflows", label: "Quick Workflows" },
            { id: "guide-directory", label: "Workspace Directory" },
            { id: "guide-golive", label: "Go-Live Checklist" },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              suppressHydrationWarning
              onClick={() => jumpToSection(pill.id)}
              className="h-8 cursor-pointer rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] transition-colors hover:border-[#111114]"
            >
              {pill.label}
            </button>
          ))}
        </div>
      </AdminCard>

      {/* 2. Live Storefront & Integration Status Strip */}
      <AdminCard id="guide-status" className="space-y-4">
        <AdminSectionHeader
          title="Live Storefront & Integration Status"
          icon={<Globe className="h-4 w-4 text-[#111114]" />}
          action={
            <span className="font-mono text-[11px] text-[#6B6B73]">
              Preview code: {previewCode}
            </span>
          }
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] p-3.5">
            <span className="text-[11px] font-medium text-[#6B6B73]">
              Active Launch Phase
            </span>
            <p className="mt-1 text-xs font-semibold text-[#111114]">
              {launchSequence.phases.find(
                (p) => p.id === launchSequence.activePhase
              )?.label || launchSequence.activePhase}
            </p>
          </div>

          <div className="rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] p-3.5">
            <span className="text-[11px] font-medium text-[#6B6B73]">
              Whole-Site Coming Soon
            </span>
            <p
              className={`mt-1 text-xs font-semibold ${
                draft.siteAccess?.siteWideComingSoon
                  ? "text-[#DC2626]"
                  : "text-emerald-700"
              }`}
            >
              {draft.siteAccess?.siteWideComingSoon ? "On (Site Locked)" : "Off (Open)"}
            </p>
          </div>

          <div className="rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] p-3.5">
            <span className="text-[11px] font-medium text-[#6B6B73]">
              Global GSM Range
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-[#111114]">
              {gsmRangeLabel}
            </p>
          </div>

          <div className="rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] p-3.5">
            <span className="text-[11px] font-medium text-[#6B6B73]">
              Core Order Mode
            </span>
            <p className="mt-1 text-xs font-semibold text-[#111114]">
              {coreOrderMode === "preorder" ? "Pre-Order" : "In-Stock"}
            </p>
          </div>

          <div className="rounded-lg border border-[#262320] bg-[#070709] p-3.5 text-[#F5F0E8]">
            <span className="text-[11px] font-medium text-[#C9A96E]">
              KNITX Privé Mode
            </span>
            <p className="mt-1 text-xs font-semibold">
              {priveGlimpseMode === "handmade_glimpses"
                ? "Handmade Glimpses"
                : priveGlimpseMode === "live" || subBrands.prive?.status === "live"
                  ? "Live"
                  : "Sealed"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              integrations?.sanity?.configured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-[#E8E8EC] bg-[#FAFAFB] text-[#6B6B73]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              Sanity: {integrations?.sanity?.configured ? "Connected" : "Local Fallback"}
              {integrations?.sanity?.hasWriteToken ? " (Write Ready)" : ""}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              integrations?.firebase?.configured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-[#E8E8EC] bg-[#FAFAFB] text-[#6B6B73]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              Firebase Auth: {integrations?.firebase?.configured ? "Ready" : "Demo Mode"}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              integrations?.razorpay?.configured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-[#E8E8EC] bg-[#FAFAFB] text-[#6B6B73]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              Razorpay: {integrations?.razorpay?.configured ? "Ready" : "Test Mode"}
            </span>
          </span>
        </div>
      </AdminCard>

      {/* 3. Visual 5-Phase Launch Playbook */}
      <AdminCard id="guide-playbook" className="space-y-4">
        <AdminSectionHeader
          title="5-Phase Launch Playbook"
          description="Follow these 5 stages from pre-launch waitlisting to full KNITX Core & KNITX Privé operation."
          icon={<Rocket className="h-4 w-4 text-[#111114]" />}
          action={
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => onNavigateTab("pages", "launch")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A0A0A] px-3 text-xs font-medium text-white hover:opacity-85"
            >
              <span>Open Launch Sequence</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        />

        <div className="space-y-3">
          {launchSequence.phases.map((phase, idx) => {
            const active = launchSequence.activePhase === phase.id;
            const info = PHASE_PLAYBOOK_GUIDE[phase.id];
            return (
              <div
                key={phase.id}
                className={`rounded-xl border p-4 transition-colors ${
                  active
                    ? "border-[#0A0A0A] bg-[#FAFAFB]"
                    : "border-[#E8E8EC] bg-[#FFFFFF]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[10px] font-bold ${
                        active
                          ? "bg-[#DC2626] text-white"
                          : "bg-[#0A0A0A] text-white"
                      }`}
                    >
                      {info?.step || `0${idx + 1}`}
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold text-[#111114]">
                        {phase.label}
                      </h4>
                      {phase.targetDate ? (
                        <span className="font-mono text-[10px] text-[#6B6B73]">
                          Target: {phase.targetDate}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {active ? (
                      <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10px] font-medium text-white">
                        Active Now
                      </span>
                    ) : null}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => onNavigateTab("pages", "launch")}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-[#E8E8EC] bg-white px-2.5 text-[11px] font-medium text-[#111114] hover:border-[#111114]"
                    >
                      <span>Open Launch Sequence →</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#ECECF0] pt-3 text-xs md:grid-cols-2">
                  <div>
                    <span className="block text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B6B73]">
                      What Public Sees
                    </span>
                    <p className="mt-1 leading-relaxed text-[#222222]">
                      {info?.whatPublicSees || phase.subtitle}
                    </p>
                  </div>
                  <div>
                    <span className="block text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B6B73]">
                      What To Do
                    </span>
                    <p className="mt-1 leading-relaxed text-[#444444]">
                      {info?.whatToDo || phase.notes}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AdminCard>

      {/* 4. Quick Workflows Grid */}
      <AdminCard id="guide-workflows" className="space-y-4">
        <AdminSectionHeader
          title="Quick Workflows"
          description="Plain-English shortcuts to the most common founder & operator tasks."
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {QUICK_WORKFLOWS.map((wf) => {
            const Icon = wf.icon;
            return (
              <div
                key={wf.title}
                className="flex flex-col justify-between rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[#111114]" />
                    <h4 className="text-[13px] font-semibold text-[#111114]">
                      {wf.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6B6B73]">
                    {wf.summary}
                  </p>
                </div>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => onNavigateTab(wf.targetTab, wf.targetSubTab)}
                  className="mt-4 inline-flex h-8 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A0A0A] px-3 text-[11px] font-medium text-white hover:opacity-85"
                >
                  <span>{wf.actionLabel} →</span>
                </button>
              </div>
            );
          })}
        </div>
      </AdminCard>

      {/* 5. All Admin Workspaces Directory */}
      <AdminCard id="guide-directory" className="space-y-4">
        <AdminSectionHeader
          title="Workspace Directory"
          description="Click any row to jump directly to that workspace and sub-tab."
        />

        <div className="divide-y divide-[#ECECF0] overflow-hidden rounded-xl border border-[#E8E8EC]">
          {TAB_DIRECTORY.map((item) => (
            <button
              key={`${item.id}-${item.name}`}
              type="button"
              suppressHydrationWarning
              onClick={() => onNavigateTab(item.id, item.subTab)}
              className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] px-4 py-3 text-left transition-colors hover:bg-[#FAFAFB]"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
                <span className="w-56 shrink-0 text-xs font-semibold text-[#111114]">
                  {item.name}
                </span>
                <span className="text-xs text-[#6B6B73]">
                  {item.description}
                </span>
              </div>
              <span className="text-xs font-medium text-[#111114]">
                Open →
              </span>
            </button>
          ))}
        </div>
      </AdminCard>

      {/* 6. Go-Live & Sanity Setup Card */}
      <AdminCard id="guide-golive" className="space-y-4">
        <AdminSectionHeader
          title="Production Launch & Stack Checklist"
          description="Free-tier production stack: Vercel Hobby + Sanity Free + Firebase Spark + Razorpay (pay-per-sale)."
          icon={<ShieldCheck className="h-4 w-4 text-[#111114]" />}
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ul className="space-y-2 rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4 text-xs text-[#333333]">
            <li>
              <strong className="font-semibold text-[#111114]">1. Vercel Hobby:</strong>{" "}
              Set Root Directory to <code className="font-mono">web</code> and copy env vars from <code className="font-mono">web/.env.example</code>.
            </li>
            <li>
              <strong className="font-semibold text-[#111114]">2. Sanity Free:</strong>{" "}
              Allow CORS origins <code className="font-mono">http://localhost:3000</code>, <code className="font-mono">http://localhost:3333</code>, and <code className="font-mono">https://knitx.in</code>.
            </li>
            <li>
              <strong className="font-semibold text-[#111114]">3. Firebase Spark:</strong>{" "}
              Enable Google + Email/Password sign-in and authorize your production domain.
            </li>
            <li>
              <strong className="font-semibold text-[#111114]">4. Razorpay Webhook:</strong>{" "}
              Point <code className="font-mono">payment.captured</code> &amp; <code className="font-mono">order.paid</code> to <code className="font-mono">https://knitx.in/api/razorpay/webhook</code> and set <code className="font-mono">ADMIN_PASSCODE</code> off default.
            </li>
          </ul>

          <div className="space-y-2.5 rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111114]">
              <Terminal className="h-3.5 w-3.5" />
              <span>Quick CLI Commands</span>
            </div>
            {CLI_COMMANDS.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8E8EC] bg-white px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-medium text-[#6B6B73]">
                    {item.label}
                  </span>
                  <code className="block truncate font-mono text-[11px] text-[#111114]">
                    {item.cmd}
                  </code>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => void handleCopyText(item.id, item.cmd)}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-2.5 text-[11px] font-medium text-[#111114] hover:border-[#111114]"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </AdminCard>
    </div>
  );
}
