"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Copy,
  Eye,
  Globe,
  Lock,
  Palette,
  Rocket,
  Search,
  Shirt,
  Users,
  X,
} from "lucide-react";
import type { LaunchPhaseId } from "@/lib/core-catalog";

export type AdminSectionId =
  | "overview"
  | "layouts"
  | "pages"
  | "design"
  | "catalog"
  | "orders"
  | "audience"
  | "guide";

export interface CommandPaletteAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface AdminCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  siteWideComingSoon: boolean;
  previewCode: string;
  onNavigate: (section: AdminSectionId, subTab?: string) => void;
  onToggleSiteGate: () => void;
  onActivatePhase: (phaseId: LaunchPhaseId) => void;
  onCopyPreviewUrl: () => void;
  onOpenStore: (withPreview: boolean) => void;
}

export default function AdminCommandPalette({
  open,
  onClose,
  siteWideComingSoon,
  previewCode,
  onNavigate,
  onToggleSiteGate,
  onActivatePhase,
  onCopyPreviewUrl,
  onOpenStore,
}: AdminCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open]);

  const actions = useMemo<CommandPaletteAction[]>(
    () => [
      {
        id: "nav-overview",
        group: "Workspaces",
        label: "Go to Overview",
        hint: "Telemetry & quick launch status",
        keywords: "home dashboard status metrics",
        icon: Globe,
        onSelect: () => onNavigate("overview"),
      },
      {
        id: "nav-layouts",
        group: "Workspaces",
        label: "Layouts & Pages",
        hint: "Clean default reset & layout picker for all 9 pages",
        keywords: "layout default home core prive drops archive atelier vote submit coming soon",
        icon: Palette,
        onSelect: () => onNavigate("layouts"),
      },
      {
        id: "nav-chatbot",
        group: "Design Studio",
        label: "Announcement & Chatbot",
        hint: "Configure KNITX Concierge assistant & top announcement bar",
        keywords: "chatbot concierge assistant ai gemini announcement",
        icon: Users,
        onSelect: () => onNavigate("design", "chatbot"),
      },
      {
        id: "nav-launch",
        group: "Workspaces",
        label: "Launch & Coming Soon",
        hint: "Site-wide gate & 5-phase sequence",
        keywords: "gate coming soon launch sequence",
        icon: Rocket,
        onSelect: () => onNavigate("pages", "launch"),
      },
      {
        id: "nav-houses",
        group: "Workspaces",
        label: "Core & Privé Houses",
        hint: "Sub-brand visibility & Privé glimpses",
        keywords: "core prive subbrands glimpses",
        icon: Globe,
        onSelect: () => onNavigate("pages", "houses"),
      },
      {
        id: "nav-preview",
        group: "Workspaces",
        label: "Preview & Testers",
        hint: `Secret code ${previewCode} & tester whitelist`,
        keywords: "preview tester emails link",
        icon: Eye,
        onSelect: () => onNavigate("pages", "preview"),
      },
      {
        id: "nav-homepage-cards",
        group: "Design Studio",
        label: "Homepage & Cards",
        hint: "Section order, layout & 5 drop card styles",
        keywords: "homepage builder sections card design",
        icon: Palette,
        onSelect: () => onNavigate("design", "homepage"),
      },
      {
        id: "nav-brand-themes",
        group: "Design Studio",
        label: "Brand & Themes",
        hint: "Presets, palette, typography & announcement",
        keywords: "themes colors brand announcement access code",
        icon: Palette,
        onSelect: () => onNavigate("design", "brand"),
      },
      {
        id: "nav-announcement-bar",
        group: "Design Studio",
        label: "Announcement Bar",
        hint: "Toggle top storefront bar, copy, promo code & colors",
        keywords: "announcement bar banner top strip promo",
        icon: Palette,
        onSelect: () => onNavigate("design", "brand"),
      },
      {
        id: "nav-film",
        group: "Design Studio",
        label: "Campaign Film Studio",
        hint: "5-cut editorial trailer engine",
        keywords: "trailer film video studio",
        icon: Palette,
        onSelect: () => onNavigate("design", "film"),
      },
      {
        id: "nav-catalog-core",
        group: "Commerce",
        label: "Catalog → KNITX Core",
        hint: "Global GSM, Pre-Order & seasonal pieces",
        keywords: "core catalog gsm preorder summer winter forever",
        icon: Shirt,
        onSelect: () => onNavigate("catalog", "core"),
      },
      {
        id: "nav-catalog-drops",
        group: "Commerce",
        label: "Catalog → KNITX Privé Drops",
        hint: "Numbered drops & 1-of-1 archive pieces",
        keywords: "drops prive catalog pieces stock",
        icon: Shirt,
        onSelect: () => onNavigate("catalog", "drops"),
      },
      {
        id: "nav-orders",
        group: "Commerce",
        label: "Orders & Atelier",
        hint: "Production board & fulfillment stages",
        keywords: "orders shipping razorpay",
        icon: Shirt,
        onSelect: () => onNavigate("orders"),
      },
      {
        id: "nav-analytics",
        group: "Audience & CRM",
        label: "Analytics & Smart CRM",
        hint: "Traffic, logins & Privé membership suggestions",
        keywords: "analytics crm suggestions email csv",
        icon: Users,
        onSelect: () => onNavigate("audience", "analytics"),
      },
      {
        id: "nav-waitlist-offers",
        group: "Audience & CRM",
        label: "Waitlist, Leads & Offers",
        hint: "Queue admission, leads CSV & offer wheel",
        keywords: "waitlist leads spin wheel promo",
        icon: Users,
        onSelect: () => onNavigate("audience", "waitlist"),
      },
      {
        id: "nav-vote-submit",
        group: "Audience & CRM",
        label: "Ballot & Residency",
        hint: "Community votes & creator submissions",
        keywords: "vote ballot submit residency",
        icon: Users,
        onSelect: () => onNavigate("audience", "ballot"),
      },
      {
        id: "nav-guide",
        group: "Help",
        label: "Founder Playbook",
        hint: "Launch checklist & CLI setup commands",
        keywords: "guide playbook docs help",
        icon: BookOpen,
        onSelect: () => onNavigate("guide"),
      },
      {
        id: "act-toggle-gate",
        group: "Quick Actions",
        label: siteWideComingSoon
          ? "Turn Off Whole-Site Coming Soon"
          : "Enable Whole-Site Coming Soon",
        hint: "Save immediately to live storefront",
        keywords: "toggle lock unlock coming soon",
        icon: Lock,
        onSelect: onToggleSiteGate,
      },
      {
        id: "act-copy-preview",
        group: "Quick Actions",
        label: "Copy Secret Preview URL",
        hint: `/?preview=${previewCode}`,
        keywords: "copy preview link founder",
        icon: Copy,
        onSelect: onCopyPreviewUrl,
      },
      {
        id: "act-open-preview",
        group: "Quick Actions",
        label: "Open Founder Preview",
        hint: "Launch storefront with preview access",
        keywords: "open storefront preview",
        icon: Eye,
        onSelect: () => onOpenStore(true),
      },
      {
        id: "act-open-store",
        group: "Quick Actions",
        label: "Open Live Store",
        hint: "Open / in new tab",
        keywords: "open live store",
        icon: ArrowRight,
        onSelect: () => onOpenStore(false),
      },
      {
        id: "phase-1",
        group: "Launch Phases",
        label: "Activate Phase 1: Whole-Site Coming Soon",
        icon: Rocket,
        onSelect: () => onActivatePhase("phase_1_coming_soon"),
      },
      {
        id: "phase-2",
        group: "Launch Phases",
        label: "Activate Phase 2: Core Pre-Order",
        icon: Rocket,
        onSelect: () => onActivatePhase("phase_2_core_preorder"),
      },
      {
        id: "phase-3",
        group: "Launch Phases",
        label: "Activate Phase 3: Core Live",
        icon: Rocket,
        onSelect: () => onActivatePhase("phase_3_core_live"),
      },
      {
        id: "phase-4",
        group: "Launch Phases",
        label: "Activate Phase 4: Privé Handmade Glimpses",
        icon: Rocket,
        onSelect: () => onActivatePhase("phase_4_prive_glimpses"),
      },
      {
        id: "phase-5",
        group: "Launch Phases",
        label: "Activate Phase 5: Privé Full Live Drop",
        icon: Rocket,
        onSelect: () => onActivatePhase("phase_5_prive_live"),
      },
    ],
    [
      siteWideComingSoon,
      previewCode,
      onNavigate,
      onToggleSiteGate,
      onCopyPreviewUrl,
      onOpenStore,
      onActivatePhase,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q)) ||
        (a.keywords && a.keywords.toLowerCase().includes(q)) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
      onClose();
    }
  };

  return (
    <div
      id="kx-admin-cmd-palette"
      role="dialog"
      aria-modal="true"
      aria-label="Admin command palette"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-[#EFEFF3] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#71717A]" />
          <input
            id="kx-admin-cmd-input"
            type="text"
            suppressHydrationWarning
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to workspace, toggle site gate, activate launch phase..."
            className="w-full bg-transparent text-[13.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none"
          />
          <button
            type="button"
            suppressHydrationWarning
            aria-label="Close command palette"
            onClick={onClose}
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] text-[#71717A] hover:text-[#09090B]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[12.5px] text-[#71717A]">
              No matching commands. Try “Core”, “Privé”, “Preview”, or “Phase”.
            </p>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    suppressHydrationWarning
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      item.onSelect();
                      onClose();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                      active
                        ? "bg-[#F4F4F6] text-[#09090B]"
                        : "text-[#3F3F46] hover:bg-[#F8F8FA]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-[#71717A]" />
                      <div className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-[#09090B]">
                          {item.label}
                        </span>
                        {item.hint ? (
                          <span className="block truncate text-[11px] text-[#71717A]">
                            {item.hint}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#EFEFF3] px-2 py-0.5 text-[10px] font-medium text-[#52525B]">
                      {item.group}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#EFEFF3] bg-[#FAFAFB] px-4 py-2 text-[11px] text-[#71717A]">
          <span>↑↓ Navigate · ↵ Run · ESC Close</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
