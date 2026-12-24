"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Command,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Scissors,
  Search,
  Shirt,
  Users,
  X,
} from "lucide-react";
import {
  applyThemeVisualsToDocument,
  useStorefrontConfig,
} from "@/context/StorefrontConfigContext";
import {
  AdminCard,
  AdminSectionHeader,
  AdminSegmentedTabs,
  AdminSwitch,
} from "@/components/admin/AdminUi";
import AdminCommandPalette, {
  type AdminSectionId,
} from "@/components/admin/AdminCommandPalette";
import ThemesTab from "@/components/admin/tabs/ThemesTab";
import PageLayoutsTab from "@/components/admin/tabs/PageLayoutsTab";
import ChatbotSettingsCard from "@/components/admin/tabs/ChatbotSettingsCard";
import PagesComingSoonTab, {
  type PagesGatesSubTab,
} from "@/components/admin/tabs/PagesComingSoonTab";
import CoreCatalogTab from "@/components/admin/tabs/CoreCatalogTab";
import OffersGamesTab from "@/components/admin/tabs/OffersGamesTab";
import AnalyticsTab from "@/components/admin/tabs/AnalyticsTab";
import AdminGuideTab from "@/components/admin/tabs/AdminGuideTab";
import {
  DEFAULT_LAUNCH_SEQUENCE,
  DEFAULT_PREVIEW_ACCESS,
  DEFAULT_STOREFRONT_CONFIG,
  DEFAULT_SUB_BRANDS_CONFIG,
  applyCleanDefaultExperience,
  applyLaunchPhasePreset,
  resolveThemeVisuals,
  type CoreAccessMode,
  type CoreGarment,
  type LaunchPhaseId,
  type StoreDropPhase,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import {
  FALLBACK_DROP,
  FALLBACK_PRODUCTS,
  FALLBACK_VOTE_CANDIDATES,
} from "@/lib/fallback-data";
import type {
  CreatorSubmissionItem,
  DropCampaign,
  DropPhase,
  Product,
  ProductTier,
  VoteCandidate,
} from "@/lib/types";

const SESSION_CODE_KEY = "knitx_admin_code";
const DEFAULT_PREVIEW_PASSCODE = "KNITX-ADMIN";

type AdminTab = AdminSectionId;
type DesignSubTab = "brand" | "chatbot" | "film";
type CatalogSubTab = "core" | "drops";
type AudienceSubTab = "analytics" | "waitlist" | "ballot";

type ProductionStage =
  | "Confirmed"
  | "Pattern Cut"
  | "In Stitching"
  | "Quality Check"
  | "Dispatched";

type ApiOrderStatus =
  | "confirmed"
  | "pattern_cut"
  | "stitching"
  | "quality_check"
  | "dispatched";

const PRODUCTION_STAGES: ProductionStage[] = [
  "Confirmed",
  "Pattern Cut",
  "In Stitching",
  "Quality Check",
  "Dispatched",
];

const STAGE_TO_API_STATUS: Record<ProductionStage, ApiOrderStatus> = {
  Confirmed: "confirmed",
  "Pattern Cut": "pattern_cut",
  "In Stitching": "stitching",
  "Quality Check": "quality_check",
  Dispatched: "dispatched",
};

interface AdminWaitlistEntry {
  _id: string;
  name: string;
  email: string;
  position: number;
  status: "queued" | "invited" | "entered" | "admitted";
  accessCode: string;
  joinedAt: string;
}

interface AdminOrderItem {
  title: string;
  serialCode?: string;
  size: string;
  quantity: number;
  priceInr: number;
}

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: AdminOrderItem[];
  totalAmountInr: number;
  shippingAddress: string;
  status: ProductionStage;
  createdAt: string;
  paymentId?: string;
}

interface AdminOverviewResponse {
  ok?: boolean;
  error?: string;
  hasWriteAccess?: boolean;
  persistedToStudio?: boolean;
  studioSynced?: boolean;
  liveSync?: boolean;
  connected?: boolean;
  drop?: DropCampaign;
  drops?: DropCampaign[];
  products?: Product[];
  coreGarments?: CoreGarment[];
  integrations?: {
    sanity: {
      configured: boolean;
      hasWriteToken: boolean;
      projectId: string;
      dataset: string;
      docCounts: {
        drops: number;
        products: number;
        coreGarments: number;
        waitlist: number;
        candidates: number;
        submissions: number;
        orders: number;
        leads: number;
        hasSiteSettings: boolean;
      };
    };
    firebase: {
      configured: boolean;
    };
    razorpay: {
      configured: boolean;
    };
  };
  waitlist?: AdminWaitlistEntry[];
  orders?: Array<
    Omit<AdminOrder, "status" | "totalAmountInr" | "items"> & {
      status?: string;
      productionStage?: string;
      totalAmountInr?: number;
      totalInr?: number;
      items?: Array<{
        title?: string;
        productTitle?: string;
        serialCode?: string;
        size?: string;
        quantity?: number;
        priceInr?: number;
        product?: { title?: string; serialCode?: string; priceInr?: number };
      }>;
    }
  >;
  voteCandidates?: VoteCandidate[];
  candidates?: VoteCandidate[];
  submissions?: CreatorSubmissionItem[];
}

interface ToastMessage {
  id: number;
  tone: "success" | "error";
  text: string;
}

const ACCENT_PRESETS = [
  { name: "Obsidian Ink", hex: "#111113" },
  { name: "Jet Black", hex: "#000000" },
  { name: "Electric Cobalt", hex: "#1A4BFF" },
  { name: "Hunter Green", hex: "#143628" },
  { name: "Atelier Garnet", hex: "#8C1D18" },
] as const;

const IMAGE_PRESETS = [
  { label: "1-of-1 Jacket", url: "/images/look-1of1-jacket.jpg" },
  { label: "1-of-1 Knit", url: "/images/look-1of1-knit.jpg" },
  { label: "Batch Hoodie", url: "/images/look-batch-hoodie.jpg" },
  { label: "Batch Tee", url: "/images/look-batch-tee.jpg" },
  { label: "Core Slate Hoodie", url: "/images/v12-core-hoodie-slate.jpg" },
  { label: "Core Duo", url: "/images/v12-core-campaign-duo.jpg" },
];

function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString("en-IN")}`;
}

function formatShortDate(iso: string, mounted: boolean): string {
  if (!mounted || !iso) return "—";
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Date(parsed).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isoToDatetimeLocal(iso: string): string {
  if (!iso || !iso.trim()) return "";
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "";
  const d = new Date(parsed);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function datetimeLocalToIso(value: string, fallbackIso: string): string {
  if (!value || !value.trim()) return "";
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return fallbackIso;
  return new Date(parsed).toISOString();
}

function normalizeStage(raw?: string): ProductionStage {
  const lower = (raw || "").trim().toLowerCase();
  if (lower.includes("pattern") || lower === "cut") return "Pattern Cut";
  if (lower.includes("stitch") || lower.includes("production"))
    return "In Stitching";
  if (lower.includes("quality") || lower === "qc") return "Quality Check";
  if (lower.includes("dispatch") || lower.includes("ship")) return "Dispatched";
  return "Confirmed";
}

function isAdmittedStatus(status: AdminWaitlistEntry["status"]): boolean {
  return status === "admitted" || status === "invited" || status === "entered";
}

function formatCoreAccessModeLabel(mode: CoreAccessMode): string {
  if (mode === "open") return "OPEN";
  if (mode === "locked") return "ADMITTED DROP ACCOUNTS ONLY";
  return "DROP 1 & COMMUNITY ACCOUNTS";
}

function generateAccessCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `KX-${hash.toString(16).toUpperCase().padStart(4, "0").slice(0, 4)}`;
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

interface GarmentFormState {
  _id?: string;
  title: string;
  serialCode: string;
  priceInr: number;
  tier: ProductTier;
  totalUnits: number;
  remainingUnits: number;
  gsmWeight: string;
  fabric: string;
  imageUrl: string;
  isMystery: boolean;
  description: string;
}

const EMPTY_GARMENT_FORM: GarmentFormState = {
  title: "",
  serialCode: "KX-SB-09",
  priceInr: 3600,
  tier: "small-batch",
  totalUnits: 4,
  remainingUnits: 4,
  gsmWeight: "440 GSM",
  fabric: "100% Combed Ring-Spun Heavyweight Cotton",
  imageUrl: "/images/look-batch-hoodie.jpg",
  isMystery: false,
  description:
    "Numbered small-batch architectural garment cut to order in our studio.",
};

export default function AdminPortalClient() {
  const {
    rawConfig: config,
    resolvedVisuals,
    saving: configSaving,
    updateConfig,
    resetConfig,
  } = useStorefrontConfig();

  const [mounted, setMounted] = useState(false);
  const [adminCode, setAdminCode] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [gatesSubTab, setGatesSubTab] = useState<PagesGatesSubTab>("launch");
  const [designSubTab, setDesignSubTab] = useState<DesignSubTab>("brand");
  const [catalogSubTab, setCatalogSubTab] = useState<CatalogSubTab>("core");
  const [audienceSubTab, setAudienceSubTab] = useState<AudienceSubTab>("analytics");
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [previewCopied, setPreviewCopied] = useState(false);
  const [envKeysCopied, setEnvKeysCopied] = useState(false);
  const [liveSync, setLiveSync] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [lastSavedInfo, setLastSavedInfo] = useState<{
    via: "sanity_disk" | "disk" | "error";
    studioError?: string;
    timestamp: number;
  } | null>(null);

  // Operational data
  const [drop, setDrop] = useState<DropCampaign>(FALLBACK_DROP);
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [coreGarments, setCoreGarments] = useState<CoreGarment[]>([]);
  const [integrations, setIntegrations] =
    useState<AdminOverviewResponse["integrations"] | null>(null);
  const [waitlist, setWaitlist] = useState<AdminWaitlistEntry[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [voteCandidates, setVoteCandidates] = useState<VoteCandidate[]>(
    FALLBACK_VOTE_CANDIDATES
  );
  const [submissions, setSubmissions] = useState<CreatorSubmissionItem[]>([]);

  // Customizer draft state
  const [draft, setDraft] = useState<StorefrontConfig>(
    DEFAULT_STOREFRONT_CONFIG
  );
  const [draftDirty, setDraftDirty] = useState(false);

  // Active Drop Editor state (Drops & Catalog tab)
  const [dropDraft, setDropDraft] = useState({
    dropNumber: FALLBACK_DROP.dropNumber,
    title: FALLBACK_DROP.title,
    phase: FALLBACK_DROP.phase as DropPhase,
    launchDate: FALLBACK_DROP.launchDate,
  });

  // Catalog filters & drawer
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogTierFilter, setCatalogTierFilter] = useState<
    "all" | ProductTier
  >("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"edit" | "create">("edit");
  const [garmentForm, setGarmentForm] =
    useState<GarmentFormState>(EMPTY_GARMENT_FORM);

  // Waitlist filters
  const [waitlistQuery, setWaitlistQuery] = useState("");
  const [waitlistFilter, setWaitlistFilter] = useState<
    "all" | "queued" | "admitted"
  >("all");

  // Submissions filter
  const [submissionFilter, setSubmissionFilter] = useState<
    "all" | "pending" | "approved_for_vote" | "selected"
  >("all");

  // Orders filter
  const [orderStageFilter, setOrderStageFilter] = useState<
    "all" | ProductionStage
  >("all");

  const pushToast = useCallback((tone: "success" | "error", text: string) => {
    const id = Date.now();
    setToast({ id, tone, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  // Sync draft when StorefrontConfig loads initially (if not actively edited)
  useEffect(() => {
    if (!draftDirty) {
      setDraft(config);
    }
  }, [config, draftDirty]);

  // Immediately sync live theme DNA CSS vars + data-kx-* attributes when editing presets/custom theme
  useEffect(() => {
    if (typeof document === "undefined" || !authenticated) return;
    const previewVisuals = resolveThemeVisuals(
      draft.theme,
      draft.coreStore.collections
    );
    applyThemeVisualsToDocument(previewVisuals);

    return () => {
      applyThemeVisualsToDocument(resolvedVisuals);
    };
  }, [
    authenticated,
    draft.theme,
    draft.coreStore.collections,
    resolvedVisuals,
  ]);

  // Global Cmd/Ctrl+K Command Palette shortcut
  useEffect(() => {
    if (!authenticated) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authenticated]);

  const navigateToSection = useCallback(
    (section: AdminTab, subTab?: string) => {
      setActiveTab(section);
      if (section === "pages" && subTab) {
        if (subTab === "launch" || subTab === "houses" || subTab === "preview") {
          setGatesSubTab(subTab);
        }
      } else if (section === "design" && subTab) {
        if (subTab === "brand" || subTab === "chatbot" || subTab === "film") {
          setDesignSubTab(subTab);
        } else if (subTab === "homepage") {
          setActiveTab("layouts");
        }
      } else if (section === "catalog" && subTab) {
        if (subTab === "core" || subTab === "drops") {
          setCatalogSubTab(subTab);
        }
      } else if (section === "audience" && subTab) {
        if (
          subTab === "analytics" ||
          subTab === "waitlist" ||
          subTab === "ballot"
        ) {
          setAudienceSubTab(subTab);
        }
      }
    },
    []
  );

  const fetchOverview = useCallback(
    async (code: string, isSignIn = false): Promise<boolean> => {
      if (isSignIn) {
        setAuthLoading(true);
        setAuthError("");
      } else {
        setRefreshing(true);
      }

      try {
        const res = await fetch("/api/admin/overview", {
          method: "GET",
          headers: {
            "x-knitx-admin-code": code.trim(),
          },
          cache: "no-store",
        });

        const data = (await res.json().catch(() => ({}))) as AdminOverviewResponse;

        if (res.status === 401 || res.status === 403) {
          setAuthenticated(false);
          if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(SESSION_CODE_KEY);
          }
          setAuthError(
            data.error || "Invalid admin passcode. Verify credentials and retry."
          );
          return false;
        }

        if (!res.ok) {
          // Allow preview fallback if endpoint returns 404 during local bootstrap and code matches default
          if (
            res.status === 404 &&
            code.trim().toUpperCase() === DEFAULT_PREVIEW_PASSCODE
          ) {
            setAdminCode(code.trim());
            setAuthenticated(true);
            setLiveSync(false);
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem(SESSION_CODE_KEY, code.trim());
            }
            return true;
          }
          setAuthError(
            data.error || "Unable to reach admin overview service."
          );
          return false;
        }

        const synced = Boolean(
          data.hasWriteAccess ??
            data.persistedToStudio ??
            data.studioSynced ??
            data.liveSync ??
            data.connected
        );
        setLiveSync(synced);

        const activeDrop =
          data.drop ||
          (Array.isArray(data.drops) && data.drops.length > 0
            ? data.drops[0]
            : undefined);

        if (activeDrop) {
          setDrop(activeDrop);
          setDropDraft({
            dropNumber: activeDrop.dropNumber,
            title: activeDrop.title,
            phase: activeDrop.phase,
            launchDate: activeDrop.launchDate,
          });
        }

        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }

        if (Array.isArray(data.coreGarments) && data.coreGarments.length > 0) {
          setCoreGarments(data.coreGarments);
        }

        if (data.integrations) {
          setIntegrations(data.integrations);
        }

        setWaitlist(Array.isArray(data.waitlist) ? data.waitlist : []);

        if (Array.isArray(data.orders)) {
          const normalizedOrders: AdminOrder[] = data.orders.map((o, idx) => ({
            _id: o._id || `ord-live-${idx}`,
            orderNumber: o.orderNumber || `KX-2026-0${100 + idx}`,
            customerName: o.customerName || "KNITX Collector",
            customerEmail: o.customerEmail || "collector@knitx.in",
            items: Array.isArray(o.items)
              ? o.items.map((item) => ({
                  title:
                    item.title ||
                    item.productTitle ||
                    item.product?.title ||
                    "KNITX Piece",
                  serialCode: item.serialCode || item.product?.serialCode,
                  size: item.size || "L",
                  quantity: typeof item.quantity === "number" ? item.quantity : 1,
                  priceInr:
                    typeof item.priceInr === "number"
                      ? item.priceInr
                      : typeof item.product?.priceInr === "number"
                        ? item.product.priceInr
                        : 3500,
                }))
              : [],
            totalAmountInr:
              typeof o.totalAmountInr === "number"
                ? o.totalAmountInr
                : typeof o.totalInr === "number"
                  ? o.totalInr
                  : 0,
            shippingAddress:
              o.shippingAddress || "Studio Pickup / Priority Courier, India",
            status: normalizeStage(o.status || o.productionStage),
            createdAt: o.createdAt || new Date().toISOString(),
            paymentId: o.paymentId,
          }));
          setOrders(normalizedOrders);
        } else {
          setOrders([]);
        }

        const incomingVotes = data.voteCandidates || data.candidates;
        if (Array.isArray(incomingVotes) && incomingVotes.length > 0) {
          setVoteCandidates(incomingVotes);
        }

        setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);

        setAdminCode(code.trim());
        setAuthenticated(true);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(SESSION_CODE_KEY, code.trim());
        }
        return true;
      } catch {
        if (code.trim().toUpperCase() === DEFAULT_PREVIEW_PASSCODE) {
          setAdminCode(code.trim());
          setAuthenticated(true);
          setLiveSync(false);
          if (typeof window !== "undefined") {
            window.sessionStorage.setItem(SESSION_CODE_KEY, code.trim());
          }
          return true;
        }
        setAuthError("Network error while verifying admin passcode.");
        return false;
      } finally {
        setAuthLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // Hydrate persisted session
  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(SESSION_CODE_KEY);
    if (saved) {
      setPasscodeInput(saved);
      void fetchOverview(saved, true);
    }
  }, [fetchOverview]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) {
      setAuthError("Enter your admin passcode to unlock Backstage.");
      return;
    }
    const ok = await fetchOverview(passcodeInput.trim(), true);
    if (ok) {
      pushToast("success", "Authenticated to KNITX Backstage Command Center.");
    }
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(SESSION_CODE_KEY);
    }
    setAuthenticated(false);
    setAdminCode("");
    setPasscodeInput("");
    setAuthError("");
  };

  const postAdminAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      try {
        const res = await fetch("/api/admin/actions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-knitx-admin-code": adminCode,
          },
          body: JSON.stringify({ action, payload }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          persistedToStudio?: boolean;
          product?: Product;
          entry?: Partial<AdminWaitlistEntry>;
          admittedIds?: string[];
          candidate?: VoteCandidate;
        };
        return { ok: res.ok && data.ok !== false, status: res.status, data };
      } catch {
        return { ok: false, status: 0, data: {} };
      }
    },
    [adminCode]
  );

  // --- Computed Metrics ---
  const metrics = useMemo(() => {
    const queuedCount = waitlist.filter((w) => !isAdmittedStatus(w.status)).length;
    const admittedCount = waitlist.filter((w) => isAdmittedStatus(w.status)).length;
    const totalRevenueInr = orders.reduce(
      (sum, o) => sum + (Number.isFinite(o.totalAmountInr) ? o.totalAmountInr : 0),
      0
    );
    const totalUnits = products.reduce((sum, p) => sum + p.totalUnits, 0);
    const remainingUnits = products.reduce((sum, p) => sum + p.remainingUnits, 0);
    const veiledCount = products.filter((p) => p.isMystery).length;
    const pendingSubmissions = submissions.filter((s) => s.status === "pending").length;
    const totalVotes = voteCandidates.reduce((sum, c) => sum + c.votesCount, 0);

    return {
      totalWaitlist: waitlist.length,
      queuedCount,
      admittedCount,
      admitRate:
        waitlist.length > 0
          ? Math.round((admittedCount / waitlist.length) * 100)
          : 0,
      totalOrders: orders.length,
      totalRevenueInr,
      totalUnits,
      remainingUnits,
      veiledCount,
      pendingSubmissions,
      totalVotes,
    };
  }, [waitlist, orders, products, submissions, voteCandidates]);

  // --- Customizer Handlers ---
  const patchDraft = <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDraftDirty(true);
  };

  const handlePublishConfig = async (
    overrideConfig?: Partial<StorefrontConfig>
  ) => {
    const nextConfig: StorefrontConfig = overrideConfig
      ? { ...draft, ...overrideConfig }
      : draft;
    if (overrideConfig) {
      setDraft(nextConfig);
    }
    const result = await updateConfig(nextConfig, adminCode);
    if (result.ok) {
      setDraftDirty(false);
      setLastSavedInfo({
        via: result.persistedToStudio ? "sanity_disk" : "disk",
        studioError: result.studioError,
        timestamp: Date.now(),
      });
      pushToast(
        "success",
        result.persistedToStudio
          ? "Published to Live Store, Sanity CMS & Disk Backup."
          : "Saved to Live Store & Durable Disk Store."
      );
    } else {
      setLastSavedInfo({
        via: "error",
        studioError: result.error,
        timestamp: Date.now(),
      });
      pushToast("error", result.error || "Unable to publish configuration.");
    }
  };

  const handleResetConfig = async () => {
    const result = await resetConfig(adminCode);
    setDraft(DEFAULT_STOREFRONT_CONFIG);
    setDraftDirty(false);
    if (result.ok) {
      setLastSavedInfo({
        via: result.persistedToStudio ? "sanity_disk" : "disk",
        studioError: result.studioError,
        timestamp: Date.now(),
      });
      pushToast("success", "Storefront configuration restored to house defaults.");
    } else {
      pushToast("error", result.error || "Unable to reset configuration.");
    }
  };

  const handleApplyCleanDefault = useCallback(() => {
    const next = applyCleanDefaultExperience(draft);
    setDraft(next);
    setDraftDirty(false);
    void updateConfig(next, adminCode).then((result) => {
      if (result.ok) {
        setLastSavedInfo({
          via: result.persistedToStudio ? "sanity_disk" : "disk",
          studioError: result.studioError,
          timestamp: Date.now(),
        });
        pushToast(
          "success",
          "Applied Clean Default Layout & Signature Gallery colors across all pages."
        );
      } else {
        pushToast("error", result.error || "Unable to apply clean default.");
      }
    });
  }, [adminCode, draft, pushToast, updateConfig]);

  const handleActivateLaunchPhase = useCallback(
    (phaseId: LaunchPhaseId) => {
      const next = applyLaunchPhasePreset(draft, phaseId);
      setDraft(next);
      setDraftDirty(false);
      void updateConfig(next, adminCode).then((result) => {
        if (result.ok) {
          setLastSavedInfo({
            via: result.persistedToStudio ? "sanity_disk" : "disk",
            studioError: result.studioError,
            timestamp: Date.now(),
          });
          const phaseLabel =
            (next.launchSequence || DEFAULT_LAUNCH_SEQUENCE).phases.find(
              (p) => p.id === phaseId
            )?.label || phaseId;
          if (result.persistedToStudio) {
            pushToast("success", `Activated ${phaseLabel} and synced to Sanity.`);
          } else {
            pushToast(
              "error",
              `Saved ${phaseLabel} locally only — NOT synced to Sanity, so phones/other devices will not see it.${result.studioError ? ` (${result.studioError})` : ""}`
            );
          }
        } else {
          pushToast("error", result.error || "Unable to update launch phase.");
        }
      });
    },
    [adminCode, draft, pushToast, updateConfig]
  );

  const handleToggleSiteGateFromBar = useCallback(() => {
    const nextDraft: StorefrontConfig = {
      ...draft,
      siteAccess: {
        ...draft.siteAccess,
        siteWideComingSoon: !draft.siteAccess.siteWideComingSoon,
      },
    };
    setDraft(nextDraft);
    setDraftDirty(false);
    void updateConfig(nextDraft, adminCode).then((result) => {
      if (result.ok) {
        setLastSavedInfo({
          via: result.persistedToStudio ? "sanity_disk" : "disk",
          studioError: result.studioError,
          timestamp: Date.now(),
        });
        if (result.persistedToStudio) {
          pushToast(
            "success",
            nextDraft.siteAccess.siteWideComingSoon
              ? "Whole-Site Coming Soon gate enabled and synced to Sanity."
              : "Whole-Site Coming Soon gate unlocked and synced to Sanity."
          );
        } else {
          pushToast(
            "error",
            `Site gate saved locally only — NOT synced to Sanity, so phones/other devices will not see it.${result.studioError ? ` (${result.studioError})` : ""}`
          );
        }
      } else {
        pushToast("error", result.error || "Unable to toggle site gate.");
      }
    });
  }, [adminCode, draft, pushToast, updateConfig]);

  const handleCopyPreviewUrl = useCallback(async () => {
    const code = (
      draft.previewAccess?.previewCode || DEFAULT_PREVIEW_ACCESS.previewCode
    ).trim();
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://knitx.in";
    const url = `${origin}/?preview=${encodeURIComponent(code || "KNITX-PREVIEW")}`;
    try {
      await navigator.clipboard.writeText(url);
      setPreviewCopied(true);
      pushToast("success", `Copied Secret Preview URL (/?preview=${code}).`);
      window.setTimeout(() => setPreviewCopied(false), 1800);
    } catch {
      pushToast("error", "Clipboard permission blocked — copy preview URL from Launch & Gates.");
    }
  }, [draft.previewAccess?.previewCode, pushToast]);

  // --- Drop & Catalog Handlers ---
  const handleUpdateActiveDrop = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("update_drop");
    const updatedDrop: DropCampaign = {
      ...drop,
      dropNumber: dropDraft.dropNumber.trim() || drop.dropNumber,
      title: dropDraft.title.trim() || drop.title,
      phase: dropDraft.phase,
      launchDate: dropDraft.launchDate,
    };
    setDrop(updatedDrop);

    const mappedStorePhase: StoreDropPhase =
      updatedDrop.phase === "live"
        ? "live"
        : updatedDrop.phase === "sold_out"
          ? "sold_out"
          : "waitlist";

    const res = await postAdminAction("update_drop", {
      _id: updatedDrop._id,
      dropNumber: updatedDrop.dropNumber,
      title: updatedDrop.title,
      phase: updatedDrop.phase,
      launchDate: updatedDrop.launchDate,
    });

    await updateConfig(
      {
        activeDropNumber: updatedDrop.dropNumber,
        activeDropTitle: updatedDrop.title,
        dropPhase: mappedStorePhase,
        dropLaunchDate: updatedDrop.launchDate,
      },
      adminCode
    );
    setDraft((prev) => ({
      ...prev,
      activeDropNumber: updatedDrop.dropNumber,
      activeDropTitle: updatedDrop.title,
      dropPhase: mappedStorePhase,
      dropLaunchDate: updatedDrop.launchDate,
    }));

    setBusyAction(null);
    pushToast(
      "success",
      res.ok
        ? `Updated ${updatedDrop.dropNumber} — ${updatedDrop.title}.`
        : `Updated ${updatedDrop.dropNumber} locally (Preview Mode).`
    );
  };

  const handleToggleVeil = async (product: Product) => {
    const nextMystery = !product.isMystery;
    setBusyAction(`veil-${product._id}`);
    setProducts((prev) =>
      prev.map((p) =>
        p._id === product._id ? { ...p, isMystery: nextMystery } : p
      )
    );

    const res = await postAdminAction("update_product", {
      _id: product._id,
      isMystery: nextMystery,
    });

    setBusyAction(null);
    pushToast(
      "success",
      `${product.serialCode} ${nextMystery ? "veiled behind mystery curtain" : "revealed to storefront"}${res.ok ? "." : " (Preview Mode)."}`
    );
  };

  const openEditGarmentDrawer = (product: Product) => {
    setDrawerMode("edit");
    setGarmentForm({
      _id: product._id,
      title: product.title,
      serialCode: product.serialCode,
      priceInr: product.priceInr,
      tier: product.tier,
      totalUnits: product.totalUnits,
      remainingUnits: product.remainingUnits,
      gsmWeight: product.gsmWeight,
      fabric: product.fabric,
      imageUrl: product.imageUrl,
      isMystery: product.isMystery,
      description: product.description,
    });
    setDrawerOpen(true);
  };

  const openCreateGarmentDrawer = () => {
    setDrawerMode("create");
    const nextIndex = String(products.length + 1).padStart(2, "0");
    setGarmentForm({
      ...EMPTY_GARMENT_FORM,
      serialCode: `KX-SB-${nextIndex}`,
    });
    setDrawerOpen(true);
  };

  const handleSaveGarment = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = garmentForm.title.trim().toUpperCase();
    if (!cleanTitle) {
      pushToast("error", "Garment title is required.");
      return;
    }

    const totalUnits = Math.max(
      1,
      garmentForm.tier === "one-of-one" ? 1 : Number(garmentForm.totalUnits) || 1
    );
    const remainingUnits = Math.max(
      0,
      Math.min(totalUnits, Number(garmentForm.remainingUnits) || 0)
    );

    setBusyAction("save_garment");

    if (drawerMode === "edit" && garmentForm._id) {
      const targetId = garmentForm._id;
      const patchFields = {
        title: cleanTitle,
        serialCode: garmentForm.serialCode.trim().toUpperCase(),
        priceInr: Math.max(100, Number(garmentForm.priceInr) || 1000),
        tier: garmentForm.tier,
        totalUnits,
        remainingUnits,
        gsmWeight: garmentForm.gsmWeight.trim() || "420 GSM",
        fabric: garmentForm.fabric.trim() || "100% Heavyweight Cotton",
        imageUrl: garmentForm.imageUrl.trim() || "/images/look-batch-hoodie.jpg",
        isMystery: garmentForm.isMystery,
        description: garmentForm.description.trim(),
      };

      setProducts((prev) =>
        prev.map((p) => (p._id === targetId ? { ...p, ...patchFields } : p))
      );

      await postAdminAction("update_product", {
        _id: targetId,
        ...patchFields,
      });

      setDrawerOpen(false);
      setBusyAction(null);
      pushToast("success", `Saved changes to ${patchFields.serialCode}.`);
      return;
    }

    // Create mode
    const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newProduct: Product = {
      _id: `prod-kx-${Date.now()}`,
      title: cleanTitle,
      slug,
      serialCode: garmentForm.serialCode.trim().toUpperCase() || "KX-NEW-01",
      tier: garmentForm.tier,
      priceInr: Math.max(100, Number(garmentForm.priceInr) || 3500),
      totalUnits,
      remainingUnits,
      isMystery: garmentForm.isMystery,
      gsmWeight: garmentForm.gsmWeight.trim() || "440 GSM",
      fabric: garmentForm.fabric.trim() || "100% Heavyweight Indian Cotton",
      craftsmanship: [
        "Cut to order in our studio",
        "Individually numbered woven archive label",
      ],
      sizes:
        garmentForm.tier === "one-of-one"
          ? ["ONE SIZE (BOX FIT L/XL)"]
          : ["S", "M", "L", "XL"],
      description:
        garmentForm.description.trim() ||
        "Limited numbered KNITX garment crafted with zero deadstock.",
      imageUrl: garmentForm.imageUrl.trim() || "/images/look-batch-hoodie.jpg",
      silhouetteUrl: garmentForm.isMystery
        ? "/images/look-mystery-veil.jpg"
        : undefined,
      creatorCredit: "KNITX STUDIO",
      productionDays: garmentForm.tier === "one-of-one" ? 14 : 7,
    };

    const res = await postAdminAction("create_product", {
      title: newProduct.title,
      serialCode: newProduct.serialCode,
      tier: newProduct.tier,
      priceInr: newProduct.priceInr,
      totalUnits: newProduct.totalUnits,
      remainingUnits: newProduct.remainingUnits,
      isMystery: newProduct.isMystery,
      gsmWeight: newProduct.gsmWeight,
      fabric: newProduct.fabric,
      description: newProduct.description,
      imageUrl: newProduct.imageUrl,
      sizes: newProduct.sizes,
      craftsmanship: newProduct.craftsmanship,
      creatorCredit: newProduct.creatorCredit,
      productionDays: newProduct.productionDays,
    });

    const appended = res.data.product ? res.data.product : newProduct;
    setProducts((prev) => [appended, ...prev]);
    setDrawerOpen(false);
    setBusyAction(null);
    pushToast("success", `Added ${appended.serialCode} to catalog.`);
  };

  // --- Waitlist Handlers ---
  const handleAdmitSingle = async (entry: AdminWaitlistEntry) => {
    setBusyAction(`admit-${entry._id}`);
    const nextCode = entry.accessCode || generateAccessCode(entry.email);

    setWaitlist((prev) =>
      prev.map((w) =>
        w._id === entry._id
          ? { ...w, status: "admitted", accessCode: nextCode }
          : w
      )
    );

    const res = await postAdminAction("admit_waitlist", {
      _id: entry._id,
      status: "invited",
      position: entry.position,
      accessCode: nextCode,
      name: entry.name,
      email: entry.email,
    });

    if (res.data.entry) {
      setWaitlist((prev) =>
        prev.map((w) =>
          w._id === entry._id
            ? {
                ...w,
                status: res.data.entry?.status || "invited",
                accessCode: res.data.entry?.accessCode || w.accessCode,
              }
            : w
        )
      );
    }

    setBusyAction(null);
    pushToast(
      "success",
      `Granted account access to #${entry.position} ${entry.name} — auto-unlocked on sign-in.`
    );
  };

  const handleAdmitBatch = async (count = 5) => {
    const queued = waitlist
      .filter((w) => !isAdmittedStatus(w.status))
      .sort((a, b) => a.position - b.position)
      .slice(0, count);

    if (queued.length === 0) {
      pushToast("error", "No queued collectors remaining to grant access.");
      return;
    }

    setBusyAction("admit_batch");
    const ids = new Set(queued.map((q) => q._id));

    setWaitlist((prev) =>
      prev.map((w) =>
        ids.has(w._id)
          ? {
              ...w,
              status: "admitted",
              accessCode: w.accessCode || generateAccessCode(w.email),
            }
          : w
      )
    );

    await postAdminAction("admit_batch", {
      count: queued.length,
      status: "invited",
      ids: queued.map((q) => q._id),
    });

    setBusyAction(null);
    pushToast(
      "success",
      `Granted account access to next ${queued.length} collector${queued.length === 1 ? "" : "s"} in queue.`
    );
  };

  const handleExportWaitlistCsv = () => {
    const headers = [
      "Position",
      "Name",
      "Email",
      "Status",
      "Account Access",
      "Joined At",
    ];
    const rows = waitlist.map((w) => [
      w.position,
      w.name,
      w.email,
      isAdmittedStatus(w.status) ? "ADMITTED" : "QUEUED",
      isAdmittedStatus(w.status) ? "AUTO-UNLOCKED" : "PENDING ACCESS",
      w.joinedAt,
    ]);
    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) => r.map(escapeCsvCell).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `knitx-waitlist-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast("success", `Exported ${waitlist.length} waitlist entries to CSV.`);
  };

  // --- Vote & Submissions Handlers ---
  const handlePromoteSubmission = async (sub: CreatorSubmissionItem) => {
    setBusyAction(`promote-${sub._id}`);
    setSubmissions((prev) =>
      prev.map((s) =>
        s._id === sub._id ? { ...s, status: "approved_for_vote" } : s
      )
    );

    const existingOnBallot = voteCandidates.some(
      (c) => c.title.toLowerCase() === sub.title.toLowerCase()
    );

    if (!existingOnBallot) {
      const nextCode = `D02-V${String(voteCandidates.length + 1).padStart(2, "0")}`;
      const newCandidate: VoteCandidate = {
        _id: `cand-promoted-${sub._id}`,
        title: sub.title,
        code: nextCode,
        creatorName: sub.creatorName,
        creatorHandle: sub.creatorHandle,
        tierSuggestion: sub.category.toLowerCase().includes("1-of-1")
          ? "one-of-one"
          : "small-batch",
        description: sub.craftsmanshipNotes,
        craftsmanship: [sub.category, "Community curated submission"],
        imageUrl: sub.imageUrl || "/images/look-batch-hoodie.jpg",
        votesCount: 1,
      };
      setVoteCandidates((prev) => [...prev, newCandidate]);
    }

    const res = await postAdminAction("promote_submission_to_vote", {
      _id: sub._id,
      title: sub.title,
      creatorName: sub.creatorName,
      creatorHandle: sub.creatorHandle,
      category: sub.category,
      craftsmanshipNotes: sub.craftsmanshipNotes,
      imageUrl: sub.imageUrl,
    });

    if (res.data.candidate && !existingOnBallot) {
      const serverCand = res.data.candidate;
      setVoteCandidates((prev) =>
        prev.map((c) =>
          c._id === `cand-promoted-${sub._id}` ? serverCand : c
        )
      );
    }

    setBusyAction(null);
    pushToast("success", `Approved "${sub.title}" onto the live Community Ballot.`);
  };

  const handleUpdateSubmissionStatus = async (
    sub: CreatorSubmissionItem,
    status: CreatorSubmissionItem["status"]
  ) => {
    setBusyAction(`sub-status-${sub._id}`);
    setSubmissions((prev) =>
      prev.map((s) => (s._id === sub._id ? { ...s, status } : s))
    );

    await postAdminAction("update_submission_status", {
      _id: sub._id,
      status,
    });

    setBusyAction(null);
    pushToast(
      "success",
      status === "selected"
        ? `Selected "${sub.title}" for Studio Production.`
        : `Updated "${sub.title}" status.`
    );
  };

  // --- Orders & Atelier Handler ---
  const handleOrderStageChange = async (
    order: AdminOrder,
    stage: ProductionStage
  ) => {
    setBusyAction(`order-${order._id}`);
    setOrders((prev) =>
      prev.map((o) => (o._id === order._id ? { ...o, status: stage } : o))
    );

    await postAdminAction("update_order_status", {
      _id: order._id,
      status: STAGE_TO_API_STATUS[stage],
    });

    setBusyAction(null);
    pushToast("success", `${order.orderNumber} moved to ${stage}.`);
  };

  // --- Filtered Lists ---
  const filteredProducts = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (catalogTierFilter !== "all" && p.tier !== catalogTierFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.serialCode.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
      );
    });
  }, [products, catalogQuery, catalogTierFilter]);

  const filteredWaitlist = useMemo(() => {
    const q = waitlistQuery.trim().toLowerCase();
    return waitlist
      .filter((w) => {
        const admitted = isAdmittedStatus(w.status);
        if (waitlistFilter === "queued" && admitted) return false;
        if (waitlistFilter === "admitted" && !admitted) return false;
        if (!q) return true;
        return (
          w.name.toLowerCase().includes(q) ||
          w.email.toLowerCase().includes(q) ||
          String(w.position).includes(q)
        );
      })
      .sort((a, b) => a.position - b.position);
  }, [waitlist, waitlistQuery, waitlistFilter]);

  const sortedBallot = useMemo(
    () => [...voteCandidates].sort((a, b) => b.votesCount - a.votesCount),
    [voteCandidates]
  );

  const filteredSubmissions = useMemo(() => {
    if (submissionFilter === "all") return submissions;
    return submissions.filter((s) => s.status === submissionFilter);
  }, [submissions, submissionFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStageFilter === "all") return orders;
    return orders.filter((o) => o.status === orderStageFilter);
  }, [orders, orderStageFilter]);

  type NavItemDef = {
    id: AdminTab;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeTone?: "default" | "danger" | "emerald";
  };

  const navGroups: Array<{ groupLabel: string; items: NavItemDef[] }> = [
    {
      groupLabel: "Storefront",
      items: [
        {
          id: "overview",
          label: "Overview",
          subtitle: "Quick actions, launch status & live house pulse",
          icon: LayoutDashboard,
        },
        {
          id: "layouts",
          label: "Layouts & Pages",
          subtitle: "Clean default reset & layout picker for all 9 pages",
          icon: LayoutTemplate,
        },
        {
          id: "design",
          label: "Theme & Chatbot",
          subtitle: "Consistent colors, announcement bar, chatbot & film",
          icon: Palette,
        },
      ],
    },
    {
      groupLabel: "Operations",
      items: [
        {
          id: "pages",
          label: "Launch & Gates",
          subtitle: "5-phase rollout, site lock, Two Houses & secret preview",
          icon: Rocket,
          badge: draft.siteAccess.siteWideComingSoon ? "LOCKED" : undefined,
          badgeTone: "danger",
        },
        {
          id: "catalog",
          label: "Catalog",
          subtitle: "Core Wardrobe GSM/palette & Privé Drop pieces",
          icon: Shirt,
          badge: coreGarments.length + products.length,
        },
        {
          id: "orders",
          label: "Orders",
          subtitle: "Confirmed checkout fulfillment & atelier production stages",
          icon: Scissors,
          badge: orders.length,
        },
      ],
    },
    {
      groupLabel: "Growth",
      items: [
        {
          id: "audience",
          label: "Audience & CRM",
          subtitle: "First-party insights, collector waitlist, offers & ballot",
          icon: Users,
          badge: metrics.queuedCount || undefined,
        },
      ],
    },
  ];

  const guideNavItem: NavItemDef = {
    id: "guide",
    label: "Founder Playbook",
    subtitle: "5-phase operating guide, quick workflows & stack checklist",
    icon: BookOpen,
  };

  const navItems: NavItemDef[] = [
    ...navGroups.flatMap((g) => g.items),
    guideNavItem,
  ];

  const currentNav =
    navItems.find((item) => item.id === activeTab) || navItems[0];

  // ============================================================================
  // 1. SLEEK PASSCODE LOCK SCREEN
  // ============================================================================
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#000000] flex flex-col justify-between selection:bg-[#000000] selection:text-[#FFFFFF]">
        <header className="h-16 border-b border-[#E5E5E7] px-6 md:px-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-syne text-lg font-extrabold tracking-tight uppercase">
              {mounted ? config.brandName : "KNITX"}
            </span>
            <span className="h-4 w-px bg-[#E5E5E7]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#666666]">
              BACKSTAGE
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666] hover:text-[#000000] transition-colors"
          >
            <span>Return to Storefront</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center px-6 py-16">
          <div className="w-full max-w-[440px]">
            <div className="border border-[#E5E5E7] bg-[#FFFFFF] p-8 md:p-10">
              <div className="flex items-center justify-between mb-8">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  <Lock className="w-3.5 h-3.5 text-[#000000]" />
                  <span>KNITX BACKSTAGE · ADMIN PORTAL</span>
                </div>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: mounted ? config.accentColor : "#111113",
                  }}
                />
              </div>

              <h1 className="font-syne text-2xl md:text-[28px] font-extrabold uppercase tracking-tight leading-[1.1] text-[#000000] mb-3">
                COMMAND CENTER
              </h1>
              <p className="text-[13px] leading-relaxed text-[#666666] mb-8">
                Authenticate with your studio passcode to configure the live
                storefront, manage drop inventory, admit collectors, and track
                atelier production.
              </p>

              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-passcode-input"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#666666] mb-2"
                  >
                    ADMIN PASSCODE
                  </label>
                  <input
                    id="admin-passcode-input"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (authError) setAuthError("");
                    }}
                    placeholder="Enter passcode"
                    autoComplete="current-password"
                    suppressHydrationWarning
                    className="w-full h-11 px-3.5 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-base sm:text-[13px] tracking-[0.08em] text-[#000000] placeholder:text-[#999999] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF] transition-colors"
                  />
                </div>

                {authError && (
                  <div className="border border-[#E11D2E]/30 bg-[#E11D2E]/5 px-3.5 py-2.5 text-[12px] font-mono text-[#E11D2E]">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  suppressHydrationWarning
                  className="w-full h-11 bg-[#000000] text-[#FFFFFF] font-mono text-[11px] font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-[#1A1A1A] disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {authLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>VERIFYING CREDENTIALS</span>
                    </>
                  ) : (
                    <span>ENTER COMMAND CENTER</span>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E5E5E7] flex items-center justify-between">
                <span className="text-[11px] text-[#666666]">
                  Default preview passcode:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPasscodeInput(DEFAULT_PREVIEW_PASSCODE);
                    setAuthError("");
                  }}
                  suppressHydrationWarning
                  className="font-mono text-[11px] font-semibold text-[#000000] bg-[#F8F8F9] border border-[#E5E5E7] px-2.5 py-1 rounded-[2px] hover:border-[#000000] transition-colors cursor-pointer"
                >
                  KNITX-ADMIN
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              <span>PROTECTED STUDIO SESSION</span>
              <span>INDIA ATELIER OPS</span>
            </div>
          </div>
        </main>

        <footer className="h-12 border-t border-[#E5E5E7] px-6 md:px-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#666666]">
          <span>KNITX HOUSE OPERATIONS</span>
          <span>STRICT ACCESS CONTROL</span>
        </footer>
      </div>
    );
  }

  const activeLaunchSequence = draft.launchSequence || DEFAULT_LAUNCH_SEQUENCE;
  const activePreviewAccess = draft.previewAccess || DEFAULT_PREVIEW_ACCESS;
  const activeSubBrands = draft.subBrands || DEFAULT_SUB_BRANDS_CONFIG;
  const activeLaunchPhaseObj =
    activeLaunchSequence.phases.find(
      (p) => p.id === activeLaunchSequence.activePhase
    ) || activeLaunchSequence.phases[0];
  const storePreviewHref = draft.siteAccess.siteWideComingSoon
    ? `/?preview=${encodeURIComponent((activePreviewAccess.previewCode || "KNITX-PREVIEW").trim())}`
    : "/";
  const priveModeLabel =
    activeSubBrands.prive?.glimpseMode === "handmade_glimpses"
      ? "Handmade Glimpses"
      : activeSubBrands.prive?.glimpseMode === "live" ||
          activeSubBrands.prive?.status === "live"
        ? "Live"
        : "Sealed";

  // ============================================================================
  // 2. AUTHENTICATED EXECUTIVE COMMAND CENTER
  // ============================================================================
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFB] text-[#111114] flex selection:bg-[#0A0A0A] selection:text-[#FFFFFF]">
      {/* Executive Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[236px] lg:shrink-0 bg-[#FFFFFF] border-r border-[#E8E8EC] sticky top-0 h-screen">
        <div className="h-14 px-5 border-b border-[#ECECF0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-syne text-[16px] font-extrabold tracking-tight uppercase text-[#111114]">
              {draft.brandName || "KNITX"}
            </span>
            <span className="text-[11px] font-medium text-[#6B6B73]">
              Studio
            </span>
          </div>
          <span
            className="w-2 h-2 rounded-full ring-2 ring-[#F4F4F6]"
            style={{ backgroundColor: draft.accentColor }}
            title={`Active accent: ${draft.accentColor}`}
          />
        </div>

        {/* Quick Command Search Bar */}
        <div className="px-3.5 pt-3.5 pb-1">
          <button
            id="kx-admin-cmd-trigger"
            type="button"
            suppressHydrationWarning
            onClick={() => setCmdPaletteOpen(true)}
            className="w-full h-9 px-3 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] hover:border-[#111114]/30 flex items-center justify-between text-xs text-[#6B6B73] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>Quick jump...</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 rounded border border-[#E8E8EC] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B73]">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.groupLabel}>
              <div className="px-2.5 mb-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8E8E96]">
                {group.groupLabel}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      suppressHydrationWarning
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-[#111114] text-[#FFFFFF] shadow-xs"
                          : "text-[#55555C] hover:bg-[#F4F4F6] hover:text-[#111114]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? "text-[#FFFFFF]" : "text-[#6B6B73]"
                          }`}
                        />
                        <span className="text-[13px] font-medium truncate">
                          {item.label}
                        </span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${
                            active
                              ? "bg-white/15 text-[#FFFFFF]"
                              : item.badgeTone === "danger"
                                ? "bg-red-50 text-[#DC2626] border border-red-200"
                                : "bg-[#F4F4F6] text-[#6B6B73]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Pinned Playbook & Session Footer */}
        <div className="p-3 border-t border-[#ECECF0] space-y-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            suppressHydrationWarning
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
              activeTab === "guide"
                ? "bg-[#111114] text-[#FFFFFF]"
                : "text-[#55555C] hover:bg-[#F4F4F6] hover:text-[#111114]"
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <BookOpen
                className={`w-4 h-4 shrink-0 ${
                  activeTab === "guide" ? "text-[#FFFFFF]" : "text-[#6B6B73]"
                }`}
              />
              <span className="text-[13px] font-medium truncate">
                Founder Playbook
              </span>
            </span>
          </button>

          <div className="pt-1.5 flex items-center gap-1.5">
            <Link
              href={storePreviewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-8 px-2.5 border border-[#E8E8EC] bg-[#FFFFFF] hover:border-[#111114] rounded-lg flex items-center justify-between text-[11px] font-medium text-[#111114] transition-colors"
            >
              <span>Open Store</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6B73]" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              suppressHydrationWarning
              className="h-8 w-8 bg-[#F4F4F6] hover:bg-[#E8E8EC] rounded-lg flex items-center justify-center text-[#6B6B73] hover:text-[#111114] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky 56px Executive Header */}
        <header className="sticky top-0 z-30 h-14 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#ECECF0] px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="min-w-0 flex items-center gap-2 sm:gap-2.5">
            <span className="lg:hidden shrink-0 font-syne text-sm font-extrabold uppercase text-[#111114]">
              {draft.brandName || "KNITX"}
            </span>
            <span className="lg:hidden shrink-0 text-[#D4D4D8]">/</span>
            <h1 className="text-[14px] sm:text-[16px] font-semibold tracking-tight text-[#111114] truncate">
              {currentNav.label}
            </h1>
            <span className="hidden xl:inline-block text-[#D4D4D8]">·</span>
            <p className="hidden xl:block text-[12px] text-[#6B6B73] truncate">
              {currentNav.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-[11px] font-medium ${
                liveSync
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                  : "border-[#E8E8EC] bg-[#FAFAFB] text-[#6B6B73]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  liveSync ? "bg-emerald-600" : "bg-[#9CA3AF]"
                }`}
              />
              <span>{liveSync ? "Live Sync" : "Preview"}</span>
            </span>

            <button
              id="kx-admin-header-site-gate"
              type="button"
              onClick={handleToggleSiteGateFromBar}
              disabled={configSaving}
              suppressHydrationWarning
              title="Toggle Whole-Website Coming Soon gate and save immediately"
              aria-label={
                draft.siteAccess.siteWideComingSoon
                  ? "Whole-Site Gate Locked"
                  : "Whole-Site Gate Open"
              }
              className={`h-8 px-2.5 sm:px-3 rounded-lg border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                draft.siteAccess.siteWideComingSoon
                  ? "border-[#DC2626] bg-[#DC2626] text-[#FFFFFF] hover:opacity-90"
                  : "border-[#E8E8EC] bg-[#FFFFFF] text-[#111114] hover:border-[#111114]"
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {draft.siteAccess.siteWideComingSoon
                  ? "Site Gate: Locked"
                  : "Site Gate: Open"}
              </span>
            </button>

            <button
              id="kx-admin-save-btn"
              type="button"
              onClick={() => void handlePublishConfig()}
              disabled={configSaving}
              suppressHydrationWarning
              className="h-8 px-2.5 sm:px-3.5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#1E1E22] rounded-lg inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {draftDirty ? (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span className="sm:hidden">
                {configSaving ? "..." : "Save"}
              </span>
              <span className="hidden sm:inline">
                {configSaving
                  ? "Saving..."
                  : draftDirty
                    ? "Publish Changes"
                    : "Save Config"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void fetchOverview(adminCode, false)}
              disabled={refreshing}
              title="Refresh live studio data"
              suppressHydrationWarning
              className="hidden sm:flex h-8 w-8 border border-[#E8E8EC] bg-[#FFFFFF] hover:border-[#111114] rounded-lg items-center justify-center text-[#111114] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>

            <Link
              href={storePreviewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 h-8 px-3 border border-[#E8E8EC] bg-[#FFFFFF] hover:border-[#111114] rounded-lg text-xs font-medium text-[#111114] transition-colors"
            >
              <span>{draft.siteAccess.siteWideComingSoon ? "Preview" : "Store"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6B73]" />
            </Link>

            <button
              type="button"
              onClick={() => setCmdPaletteOpen(true)}
              title="Quick Command Search (Cmd/Ctrl+K)"
              aria-label="Quick Command Search"
              suppressHydrationWarning
              className="lg:hidden h-8 w-8 border border-[#E8E8EC] bg-[#FFFFFF] rounded-lg flex items-center justify-center text-[#111114] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              suppressHydrationWarning
              className="lg:hidden h-8 w-8 border border-[#E8E8EC] bg-[#FFFFFF] rounded-lg flex items-center justify-center text-[#6B6B73] hover:text-[#111114] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Mobile / Tablet Horizontal Tab Bar */}
        <div className="lg:hidden sticky top-14 z-20 bg-[#FFFFFF] border-b border-[#ECECF0] overflow-x-auto">
          <div className="flex items-center px-3 py-2 gap-1.5 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  suppressHydrationWarning
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#111114] text-[#FFFFFF]"
                      : "bg-[#FAFAFB] text-[#6B6B73] border border-[#E8E8EC]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === "guide" && (
            <AdminGuideTab
              draft={draft}
              integrations={integrations}
              onNavigateTab={(tab, subTab) => navigateToSection(tab, subTab)}
            />
          )}

          {/* ================================================================ */}
          {/* LAUNCH & GATES WORKSPACE                                         */}
          {/* ================================================================ */}
          {activeTab === "pages" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <AdminSegmentedTabs
                  value={gatesSubTab}
                  onChange={setGatesSubTab}
                  tabs={[
                    { id: "launch", label: "Launch Sequence" },
                    { id: "houses", label: "Two Houses & GSM" },
                    { id: "preview", label: "Preview & Access" },
                  ]}
                />
                <span className="text-xs text-[#6B6B73]">
                  Active phase:{" "}
                  <strong className="font-medium text-[#111114]">
                    {activeLaunchPhaseObj.label}
                  </strong>
                </span>
              </div>

              <PagesComingSoonTab
                draft={draft}
                patchDraft={patchDraft}
                mode="gates"
                subTab={gatesSubTab}
                onSubTabChange={setGatesSubTab}
                onApplyLaunchPhase={handleActivateLaunchPhase}
                onSaveNow={() => void handlePublishConfig()}
                saving={configSaving}
                draftDirty={draftDirty}
                lastSavedInfo={lastSavedInfo}
              />
            </div>
          )}

          {/* ================================================================ */}
          {/* LAYOUTS & PAGES WORKSPACE                                        */}
          {/* ================================================================ */}
          {activeTab === "layouts" && (
            <PageLayoutsTab
              draft={draft}
              patchDraft={patchDraft}
              onApplyCleanDefault={handleApplyCleanDefault}
              onSaveNow={() => void handlePublishConfig()}
              saving={configSaving}
              draftDirty={draftDirty}
              lastSavedInfo={lastSavedInfo}
            />
          )}

          {/* ================================================================ */}
          {/* THEME & CHATBOT WORKSPACE                                        */}
          {/* ================================================================ */}
          {activeTab === "design" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <AdminSegmentedTabs
                  value={designSubTab}
                  onChange={setDesignSubTab}
                  tabs={[
                    { id: "brand", label: "Themes & Colors" },
                    { id: "chatbot", label: "Announcement & Chatbot" },
                    { id: "film", label: "Campaign Film" },
                  ]}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleResetConfig()}
                    disabled={configSaving}
                    suppressHydrationWarning
                    className="h-8 px-3 border border-[#E8E8EC] bg-white hover:border-[#111114] rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-[#111114] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePublishConfig()}
                    disabled={configSaving}
                    suppressHydrationWarning
                    className="h-8 px-3.5 bg-[#0A0A0A] text-white hover:bg-[#1E1E22] rounded-lg inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{configSaving ? "Publishing..." : "Publish Live"}</span>
                  </button>
                </div>
              </div>

              {designSubTab === "chatbot" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECECF0] pb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-[#111114]">
                          Top Announcement Bar
                        </h3>
                        <p className="mt-0.5 text-xs text-[#6B6B73]">
                          Show or hide the slim 32px notice strip above the navbar and customize its text.
                        </p>
                      </div>
                      <AdminSwitch
                        checked={draft.announcementEnabled}
                        onCheckedChange={(next) =>
                          patchDraft("announcementEnabled", next)
                        }
                        label={draft.announcementEnabled ? "Visible" : "Hidden"}
                      />
                    </div>
                    <div className="mt-4">
                      <label
                        htmlFor="kx-quick-announcement-text"
                        className="mb-1.5 block text-[11px] font-medium text-[#55555C]"
                      >
                        Announcement Copy
                      </label>
                      <input
                        id="kx-quick-announcement-text"
                        type="text"
                        suppressHydrationWarning
                        value={draft.announcementText}
                        onChange={(e) =>
                          patchDraft("announcementText", e.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <ChatbotSettingsCard draft={draft} patchDraft={patchDraft} />
                </div>
              )}

              {designSubTab === "film" && (
                <AdminCard className="space-y-5">
                  <AdminSectionHeader
                    title="Campaign Film & Trailer Studio"
                    description="Render 5-cut 16:9, 9:16, and 1:1 campaign films in the browser — automatically synced to your Global Fabric & GSM label, active palette swatches, and Theme DNA."
                    icon={<Film className="h-4 w-4 text-[#111114]" />}
                    action={
                      <Link
                        href="/trailer"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0A0A0A] px-4 text-xs font-medium text-white hover:opacity-90"
                      >
                        <span>Open Trailer Studio</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                      <span className="text-[11px] font-medium text-[#6B6B73]">
                        Synced Global GSM
                      </span>
                      <p className="mt-1 font-mono text-sm font-semibold text-[#111114]">
                        {draft.coreStore?.gsmRangeLabel || "240–460 GSM"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                      <span className="text-[11px] font-medium text-[#6B6B73]">
                        Active Colorways
                      </span>
                      <p className="mt-1 font-mono text-sm font-semibold text-[#111114]">
                        {draft.coreStore.palette.filter((c) => c.active).length} Active Shades
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                      <span className="text-[11px] font-medium text-[#6B6B73]">
                        Export Formats
                      </span>
                      <p className="mt-1 text-sm font-semibold text-[#111114]">
                        16:9 · 9:16 · 1:1 WebM
                      </p>
                    </div>
                  </div>
                </AdminCard>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* OVERVIEW WORKSPACE                                               */}
          {/* ================================================================ */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Executive Launch Posture Hero Banner */}
              <AdminCard className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111114] px-2.5 py-0.5 text-[11px] font-medium text-white">
                        {activeLaunchPhaseObj.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          draft.siteAccess.siteWideComingSoon
                            ? "bg-red-50 text-[#DC2626] border border-red-200"
                            : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            draft.siteAccess.siteWideComingSoon
                              ? "bg-[#DC2626]"
                              : "bg-emerald-600"
                          }`}
                        />
                        {draft.siteAccess.siteWideComingSoon
                          ? "Coming Soon Gate Active"
                          : "Storefront Open"}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#E8E8EC] bg-[#FAFAFB] px-2.5 py-0.5 text-[11px] font-medium text-[#111114]">
                        Core:{" "}
                        {draft.coreStore?.orderMode === "preorder"
                          ? "Pre-Order"
                          : "In-Stock"}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#262320] bg-[#0B0B0D] px-2.5 py-0.5 text-[11px] font-medium text-[#C9A96E]">
                        Privé: {priveModeLabel}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-[#111114]">
                      {activeLaunchPhaseObj.label} — {draft.brandName}
                    </h2>
                    <p className="max-w-2xl text-[13px] text-[#6B6B73]">
                      {activeLaunchPhaseObj.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => void handleCopyPreviewUrl()}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-white px-3 text-xs font-medium text-[#111114] hover:border-[#111114]"
                    >
                      {previewCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Preview URL Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#6B6B73]" />
                          <span>Copy Preview URL</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => navigateToSection("pages", "launch")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A0A0A] px-3.5 text-xs font-medium text-white hover:opacity-90"
                    >
                      <span>Configure Gates</span>
                    </button>
                  </div>
                </div>

                {/* Interactive 5-Step Horizontal Launch Stepper */}
                <div className="mt-6 border-t border-[#ECECF0] pt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#6B6B73]">
                      5-Phase Rollout Stepper (click any phase to switch immediately)
                    </span>
                    <span className="font-mono text-[11px] text-[#6B6B73]">
                      GSM: {draft.coreStore?.gsmRangeLabel || "240–460 GSM"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    {activeLaunchSequence.phases.map((phase, index) => {
                      const active = activeLaunchSequence.activePhase === phase.id;
                      return (
                        <button
                          key={phase.id}
                          type="button"
                          suppressHydrationWarning
                          onClick={() => handleActivateLaunchPhase(phase.id)}
                          className={`group rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            active
                              ? "border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-xs"
                              : "border-[#E8E8EC] bg-[#FAFAFB] text-[#111114] hover:border-[#111114]/40 hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-[10px] font-semibold ${
                                active ? "text-[#C9A96E]" : "text-[#6B6B73]"
                              }`}
                            >
                              0{index + 1}
                            </span>
                            {active ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            ) : null}
                          </div>
                          <div className="mt-1.5 text-xs font-semibold leading-snug">
                            {phase.label.replace(/^Phase \d+\s*[·-]\s*/i, "")}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </AdminCard>

              {/* Quick Actions Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={handleApplyCleanDefault}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8E8EC] bg-white p-4 text-left transition-colors hover:border-[#111114]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#111114] text-white">
                    <RotateCcw className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111114]">
                      Clean Default Layout
                    </div>
                    <div className="text-[11px] text-[#6B6B73] truncate">
                      Consistent colors + 5-act Home
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActiveTab("layouts")}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8E8EC] bg-white p-4 text-left transition-colors hover:border-[#111114]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F6] text-[#111114]">
                    <LayoutTemplate className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111114]">
                      Change Page Layouts
                    </div>
                    <div className="text-[11px] text-[#6B6B73] truncate">
                      Switch all 9 storefront pages
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => navigateToSection("design", "chatbot")}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8E8EC] bg-white p-4 text-left transition-colors hover:border-[#111114]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F6] text-[#111114]">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111114]">
                      Concierge Chatbot
                    </div>
                    <div className="text-[11px] text-[#6B6B73] truncate">
                      {draft.chatbot?.enabled !== false ? "Active on storefront" : "Currently hidden"}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={handleToggleSiteGateFromBar}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8E8EC] bg-white p-4 text-left transition-colors hover:border-[#111114]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F6] text-[#111114]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111114]">
                      {draft.siteAccess.siteWideComingSoon ? "Unlock Website" : "Lock Coming Soon"}
                    </div>
                    <div className="text-[11px] text-[#6B6B73] truncate">
                      Instant whole-site gate toggle
                    </div>
                  </div>
                </button>
              </div>

              {/* 4 Executive KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#6B6B73]">
                      Waitlist Queue
                    </span>
                    <Users className="w-4 h-4 text-[#8E8E96]" />
                  </div>
                  <div className="font-mono text-3xl font-semibold tabular-nums text-[#111114]">
                    {metrics.queuedCount}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#6B6B73]">
                    <span>Awaiting admission</span>
                    <span className="font-mono text-[11px] tabular-nums text-[#111114]">
                      {metrics.totalWaitlist} total
                    </span>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#6B6B73]">
                      Admitted Collectors
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#8E8E96]" />
                  </div>
                  <div className="font-mono text-3xl font-semibold tabular-nums text-[#111114]">
                    {metrics.admittedCount}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#6B6B73]">
                    <span>Unlocked on sign-in</span>
                    <span className="font-mono text-[11px] tabular-nums text-[#111114]">
                      {metrics.admitRate}% rate
                    </span>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#6B6B73]">
                      Confirmed Revenue
                    </span>
                    <Activity className="w-4 h-4 text-[#8E8E96]" />
                  </div>
                  <div className="font-mono text-3xl font-semibold tabular-nums text-[#111114]">
                    {formatInr(metrics.totalRevenueInr)}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#6B6B73]">
                    <span>Verified volume</span>
                    <span className="font-mono text-[11px] tabular-nums text-[#111114]">
                      {metrics.totalOrders} orders
                    </span>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#6B6B73]">
                      Remaining Drop Stock
                    </span>
                    <Package className="w-4 h-4 text-[#8E8E96]" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-semibold tabular-nums text-[#111114]">
                      {metrics.remainingUnits}
                    </span>
                    <span className="font-mono text-sm tabular-nums text-[#6B6B73]">
                      / {metrics.totalUnits} units
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-[#F4F4F6] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${
                          metrics.totalUnits > 0
                            ? Math.round(
                                (metrics.remainingUnits / metrics.totalUnits) *
                                  100
                              )
                            : 0
                        }%`,
                        backgroundColor: draft.accentColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* System & Integration Status */}
              <div
                id="kx-admin-system-status"
                className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECF0] pb-3.5">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111114]">
                      System &amp; Integration Health
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B6B73]">
                      Live connection telemetry for Sanity CMS, Firebase Auth, and Razorpay Checkout.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      id="kx-admin-copy-env-keys"
                      type="button"
                      suppressHydrationWarning
                      onClick={() => {
                        const envTemplate = [
                          "# Firebase Auth (web/.env.local)",
                          "NEXT_PUBLIC_FIREBASE_API_KEY=",
                          "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=",
                          "NEXT_PUBLIC_FIREBASE_PROJECT_ID=",
                          "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=",
                          "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=",
                          "NEXT_PUBLIC_FIREBASE_APP_ID=",
                          "",
                          "# Razorpay Checkout (web/.env.local)",
                          "NEXT_PUBLIC_RAZORPAY_KEY_ID=",
                          "RAZORPAY_KEY_ID=",
                          "RAZORPAY_KEY_SECRET=",
                          "RAZORPAY_WEBHOOK_SECRET=",
                        ].join("\n");
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          void navigator.clipboard.writeText(envTemplate).then(() => {
                            setEnvKeysCopied(true);
                            pushToast(
                              "success",
                              "Copied Firebase & Razorpay .env.local keys to clipboard."
                            );
                            window.setTimeout(() => setEnvKeysCopied(false), 2000);
                          });
                        }
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs font-medium text-[#111114] hover:border-[#111114]"
                    >
                      {envKeysCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Copied .env.local Keys</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#6B6B73]" />
                          <span>Copy .env.local Keys</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => void fetchOverview(adminCode)}
                      disabled={refreshing}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-white px-3 text-xs font-medium text-[#111114] hover:border-[#111114] disabled:opacity-40"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                      />
                      <span>Refresh Status</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {/* Sanity Card */}
                  <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111114]">
                        Sanity CMS
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          integrations?.sanity.configured
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "border border-[#E8E8EC] bg-white text-[#6B6B73]"
                        }`}
                      >
                        {integrations?.sanity.configured
                          ? integrations.sanity.hasWriteToken
                            ? "Read + Write"
                            : "Read-Only"
                          : "Local Fallback"}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[11px] text-[#6B6B73]">
                      Project:{" "}
                      <span className="font-semibold text-[#111114]">
                        {integrations?.sanity.projectId || "unconfigured"}
                      </span>{" "}
                      /{" "}
                      <span className="font-semibold text-[#111114]">
                        {integrations?.sanity.dataset || "production"}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#6B6B73]">
                      Settings Doc:{" "}
                      <span className="font-medium text-[#111114]">
                        {integrations?.sanity.docCounts.hasSiteSettings
                          ? "Active"
                          : "Fallback Default"}
                      </span>
                    </div>
                  </div>

                  {/* Firebase Card */}
                  <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111114]">
                        Firebase Auth
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          integrations?.firebase.configured
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "border border-amber-200 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {integrations?.firebase.configured
                          ? "Connected"
                          : "Awaiting API Keys"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#6B6B73]">
                      {integrations?.firebase.configured
                        ? "Handles collector Google Sign-In, email/password sessions, and UID-verified community votes."
                        : "Add keys to web/.env.local & restart server"}
                    </p>
                  </div>

                  {/* Razorpay Card */}
                  <div className="rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111114]">
                        Razorpay Checkout
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          integrations?.razorpay.configured
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "border border-amber-200 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {integrations?.razorpay.configured
                          ? "Keys Loaded"
                          : "Awaiting API Keys"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#6B6B73]">
                      {integrations?.razorpay.configured
                        ? "Server-recomputed bundle & promo totals enforced on checkout verification."
                        : "Add keys to web/.env.local & restart server"}
                    </p>
                  </div>
                </div>

                {integrations?.sanity.docCounts ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E8E8EC] bg-white px-3.5 py-2.5 text-xs text-[#6B6B73]">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <span>
                        Drops:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.drops}
                        </strong>
                      </span>
                      <span>
                        Drop Pieces:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.products}
                        </strong>
                      </span>
                      <span>
                        Core Garments:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.coreGarments}
                        </strong>
                      </span>
                      <span>
                        Waitlist:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.waitlist}
                        </strong>
                      </span>
                      <span>
                        Orders:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.orders}
                        </strong>
                      </span>
                      <span>
                        Leads:{" "}
                        <strong className="font-mono text-[#111114]">
                          {integrations.sanity.docCounts.leads}
                        </strong>
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Live Quick-Toggles Control Strip */}
              <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                  <div>
                    <div className="text-xs font-medium text-[#6B6B73] mb-2">
                      Live Drop Phase Switcher
                    </div>
                    <div className="inline-flex flex-wrap border border-[#E8E8EC] bg-[#F4F4F6] p-1 rounded-lg gap-1">
                      {(
                        [
                          { id: "waitlist", label: "Waitlist" },
                          { id: "live", label: "Live Drop" },
                          { id: "core_early", label: "Core Early" },
                          { id: "sold_out", label: "Sold Out" },
                        ] as const
                      ).map((phase) => {
                        const active = draft.dropPhase === phase.id;
                        return (
                          <button
                            key={phase.id}
                            type="button"
                            onClick={() =>
                              void handlePublishConfig({ dropPhase: phase.id })
                            }
                            suppressHydrationWarning
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              active
                                ? "bg-[#FFFFFF] text-[#111114] shadow-xs"
                                : "text-[#6B6B73] hover:text-[#111114]"
                            }`}
                          >
                            {phase.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <AdminSwitch
                      checked={draft.announcementEnabled}
                      onCheckedChange={(next) =>
                        void handlePublishConfig({ announcementEnabled: next })
                      }
                      label="Announcement Bar"
                    />
                    <AdminSwitch
                      checked={draft.coreEnabled}
                      onCheckedChange={(next) =>
                        void handlePublishConfig({ coreEnabled: next })
                      }
                      label="Core Wardrobe"
                    />
                  </div>
                </div>
              </div>

              {/* Operational Two-Column Overview */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Recent Waitlist Arrivals */}
                <div className="xl:col-span-7 bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="px-5 py-4 border-b border-[#ECECF0] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111114]">
                        Recent Waitlist Arrivals
                      </h2>
                      <p className="text-xs text-[#6B6B73]">
                        Latest collector queue registrations
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleAdmitBatch(5)}
                        disabled={busyAction === "admit_batch"}
                        suppressHydrationWarning
                        className="h-8 px-3 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#1E1E22] rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Admit Next 5
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToSection("audience", "waitlist")}
                        suppressHydrationWarning
                        className="h-8 px-3 border border-[#E8E8EC] hover:border-[#111114] rounded-lg text-xs font-medium text-[#111114] transition-colors cursor-pointer"
                      >
                        Full Queue
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#ECECF0] bg-[#FAFAFB] text-[11px] font-medium text-[#6B6B73]">
                          <th className="py-2.5 px-4 font-medium">#</th>
                          <th className="py-2.5 px-4 font-medium">Collector</th>
                          <th className="py-2.5 px-4 font-medium">Status</th>
                          <th className="py-2.5 px-4 font-medium">Access</th>
                          <th className="py-2.5 px-4 font-medium text-right">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECECF0] text-[13px]">
                        {waitlist.slice(0, 6).map((entry) => {
                          const admitted = isAdmittedStatus(entry.status);
                          return (
                            <tr
                              key={entry._id}
                              className="hover:bg-[#FAFAFB] transition-colors"
                            >
                              <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#6B6B73]">
                                #{entry.position}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-medium text-[#111114]">
                                  {entry.name}
                                </div>
                                <div className="font-mono text-[11px] text-[#6B6B73]">
                                  {entry.email}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                    admitted
                                      ? "bg-[#111114] text-[#FFFFFF]"
                                      : "bg-[#F4F4F6] text-[#6B6B73]"
                                  }`}
                                >
                                  {admitted ? "Admitted" : "Queued"}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                    admitted
                                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                      : "bg-[#FAFAFB] text-[#6B6B73] border border-[#E8E8EC]"
                                  }`}
                                >
                                  {admitted ? "Unlocked" : "Pending"}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                {admitted ? (
                                  <span className="text-xs text-[#6B6B73]">
                                    Access granted
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => void handleAdmitSingle(entry)}
                                    disabled={
                                      busyAction === `admit-${entry._id}`
                                    }
                                    suppressHydrationWarning
                                    className="px-2.5 py-1 border border-[#111114] text-[#111114] hover:bg-[#111114] hover:text-[#FFFFFF] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                  >
                                    Admit
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* House Snapshot & Production Queue */}
                <div className="xl:col-span-5 space-y-4">
                  <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-semibold text-[#111114]">
                        House Snapshot
                      </h2>
                      <span className="font-mono text-[11px] text-[#6B6B73]">
                        {draft.activeDropNumber}
                      </span>
                    </div>

                    <div className="divide-y divide-[#ECECF0] text-[13px]">
                      <div className="py-3 flex items-center justify-between">
                        <span className="text-[#6B6B73]">
                          Mystery Veiled Pieces
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#111114]">
                          {metrics.veiledCount} / {products.length}
                        </span>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <span className="text-[#6B6B73]">
                          Core Wardrobe Access
                        </span>
                        <span className="text-xs font-medium px-2.5 py-0.5 bg-[#FAFAFB] border border-[#E8E8EC] rounded-full text-[#111114]">
                          {formatCoreAccessModeLabel(draft.coreAccessMode)}
                        </span>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <span className="text-[#6B6B73]">
                          Core Wardrobe Status
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#111114]">
                          {draft.coreStore.enabled ? "Live" : "Hidden"} ·{" "}
                          {draft.coreStore.palette.filter((c) => c.active).length} colors
                        </span>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <span className="text-[#6B6B73]">
                          Pending Creator Submissions
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#111114]">
                          {metrics.pendingSubmissions}
                        </span>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <span className="text-[#6B6B73]">
                          Community Ballot Votes
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#111114]">
                          {metrics.totalVotes.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#ECECF0] grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => navigateToSection("design", "homepage")}
                        suppressHydrationWarning
                        className="h-9 px-3 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#1E1E22] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                      >
                        Design Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToSection("orders")}
                        suppressHydrationWarning
                        className="h-9 px-3 border border-[#E8E8EC] hover:border-[#111114] rounded-lg text-xs font-medium text-[#111114] transition-colors cursor-pointer"
                      >
                        Orders Board
                      </button>
                    </div>
                  </div>

                  {/* Latest Orders Mini Feed */}
                  <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#111114]">
                        Active Production Queue
                      </h3>
                      <span className="font-mono text-[11px] text-[#6B6B73]">
                        {orders.length} orders
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {orders.slice(0, 3).map((ord) => (
                        <div
                          key={ord._id}
                          className="p-3 bg-[#FAFAFB] border border-[#E8E8EC] rounded-lg flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-semibold text-[#111114]">
                              {ord.orderNumber}
                            </div>
                            <div className="text-xs text-[#6B6B73] truncate">
                              {ord.customerName} · {ord.items.length} item
                              {ord.items.length === 1 ? "" : "s"}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-xs font-semibold tabular-nums text-[#111114]">
                              {formatInr(ord.totalAmountInr)}
                            </div>
                            <div className="text-[11px] capitalize text-[#6B6B73]">
                              {ord.status}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* DESIGN STUDIO -> BRAND & THEMES                                  */}
          {/* ================================================================ */}
          {activeTab === "design" && designSubTab === "brand" && (
            <div className="space-y-6">
              {/* Split Controls + Live Interactive Mini-Preview */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left Controls */}
                <div className="xl:col-span-7 space-y-5">
                  {/* 1. Brand & Theme Controls */}
                  <section className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-6 space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E7]">
                      <div className="flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#000000]" />
                        <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                          BRAND & THEME CONTROLS
                        </h2>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        IDENTITY
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          BRAND NAME
                        </label>
                        <input
                          type="text"
                          value={draft.brandName}
                          onChange={(e) =>
                            patchDraft("brandName", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[13px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          LOOKBOOK GRID COLUMNS
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {([3, 4] as const).map((cols) => (
                            <button
                              key={cols}
                              type="button"
                              onClick={() => patchDraft("gridColumns", cols)}
                              suppressHydrationWarning
                              className={`h-10 rounded-[2px] border font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                draft.gridColumns === cols
                                  ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                                  : "bg-[#F8F8F9] text-[#666666] border-[#E5E5E7] hover:border-[#000000] hover:text-[#000000]"
                              }`}
                            >
                              {cols} COLUMNS
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Accent Color Swatch Picker */}
                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-2">
                        ACCENT COLOR SWATCHES & CUSTOM HEX
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
                        {ACCENT_PRESETS.map((preset) => {
                          const selected =
                            draft.accentColor.toLowerCase() ===
                            preset.hex.toLowerCase();
                          return (
                            <button
                              key={preset.hex}
                              type="button"
                              onClick={() =>
                                patchDraft("accentColor", preset.hex)
                              }
                              suppressHydrationWarning
                              className={`p-2.5 border rounded-[2px] text-left transition-all cursor-pointer ${
                                selected
                                  ? "border-[#000000] bg-[#F8F8F9]"
                                  : "border-[#E5E5E7] bg-[#FFFFFF] hover:border-[#000000]"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span
                                  className="w-5 h-5 rounded-[2px] border border-black/15"
                                  style={{ backgroundColor: preset.hex }}
                                />
                                {selected && (
                                  <Check className="w-3.5 h-3.5 text-[#000000]" />
                                )}
                              </div>
                              <div className="text-[11px] font-medium leading-tight text-[#000000]">
                                {preset.name}
                              </div>
                              <div className="font-mono text-[10px] text-[#666666]">
                                {preset.hex}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(draft.accentColor)
                              ? draft.accentColor
                              : "#111113"
                          }
                          onChange={(e) =>
                            patchDraft("accentColor", e.target.value.toUpperCase())
                          }
                          suppressHydrationWarning
                          className="h-10 w-12 p-1 bg-[#FFFFFF] border border-[#E5E5E7] rounded-[2px] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={draft.accentColor}
                          onChange={(e) =>
                            patchDraft("accentColor", e.target.value)
                          }
                          placeholder="#111113"
                          suppressHydrationWarning
                          className="w-40 h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                        <span className="text-[12px] text-[#666666]">
                          Applies live to badges, status dots & active accents
                        </span>
                      </div>
                    </div>

                    {/* Top Announcement Bar Control Card */}
                    <div
                      id="kx-admin-announcement-card"
                      className="mt-4 rounded-xl border border-[#E8E8EC] bg-[#FAFAFB] p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-semibold text-[#111114]">
                            Top Announcement Bar
                          </div>
                          <div className="text-xs text-[#6B6B73]">
                            Optional pinned bar above the storefront header. Off by default for a clean gallery header.
                          </div>
                        </div>
                        <AdminSwitch
                          id="kx-admin-announcement-toggle"
                          checked={draft.announcementEnabled}
                          onCheckedChange={(next) =>
                            patchDraft("announcementEnabled", next)
                          }
                          label={draft.announcementEnabled ? "Visible" : "Off"}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-8">
                          <label className="mb-1 block text-[11px] font-medium text-[#6B6B73]">
                            Announcement Copy
                          </label>
                          <input
                            id="kx-admin-announcement-text"
                            type="text"
                            value={draft.announcementText}
                            onChange={(e) =>
                              patchDraft("announcementText", e.target.value)
                            }
                            placeholder="e.g. Complimentary insured shipping across India"
                            suppressHydrationWarning
                            className="h-9 w-full rounded-lg border border-[#E8E8EC] bg-white px-3 text-xs text-[#111114] focus:border-[#111114] focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="mb-1 block text-[11px] font-medium text-[#6B6B73]">
                            Optional Promo Code
                          </label>
                          <input
                            type="text"
                            value={draft.engagement?.promoCode || ""}
                            onChange={(e) =>
                              patchDraft("engagement", {
                                ...draft.engagement,
                                promoCode: e.target.value.toUpperCase(),
                              })
                            }
                            placeholder="KNITX10"
                            suppressHydrationWarning
                            className="h-9 w-full rounded-lg border border-[#E8E8EC] bg-white px-3 font-mono text-xs uppercase text-[#111114] focus:border-[#111114] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-2.5">
                          <input
                            type="color"
                            suppressHydrationWarning
                            value={
                              /^#[0-9A-Fa-f]{6}$/.test(
                                draft.theme?.announcementBg || ""
                              )
                                ? draft.theme.announcementBg
                                : "#0A0A0A"
                            }
                            onChange={(e) =>
                              patchDraft("theme", {
                                ...draft.theme,
                                announcementBg: e.target.value.toUpperCase(),
                              })
                            }
                            className="h-8 w-10 cursor-pointer rounded border border-[#E8E8EC] bg-white p-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-medium text-[#6B6B73]">
                              Bar Background
                            </span>
                            <span className="font-mono text-[11px] text-[#111114]">
                              {draft.theme?.announcementBg || "#0A0A0A"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <input
                            type="color"
                            suppressHydrationWarning
                            value={
                              /^#[0-9A-Fa-f]{6}$/.test(
                                draft.theme?.announcementInk || ""
                              )
                                ? draft.theme.announcementInk
                                : "#FFFFFF"
                            }
                            onChange={(e) =>
                              patchDraft("theme", {
                                ...draft.theme,
                                announcementInk: e.target.value.toUpperCase(),
                              })
                            }
                            className="h-8 w-10 cursor-pointer rounded border border-[#E8E8EC] bg-white p-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-medium text-[#6B6B73]">
                              Bar Text Color
                            </span>
                            <span className="font-mono text-[11px] text-[#111114]">
                              {draft.theme?.announcementInk || "#FFFFFF"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 2. Hero & Copy Studio */}
                  <section className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E7]">
                      <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                        HERO & COPY STUDIO
                      </h2>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        EDITORIAL COPY
                      </span>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                        HERO EYEBROW TEXT
                      </label>
                      <input
                        type="text"
                        value={draft.heroEyebrow}
                        onChange={(e) =>
                          patchDraft("heroEyebrow", e.target.value)
                        }
                        suppressHydrationWarning
                        className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                        HERO HEADLINE OVERRIDE (LEAVE EMPTY TO USE ACTIVE DROP
                        TITLE)
                      </label>
                      <input
                        type="text"
                        value={draft.heroTitleOverride}
                        onChange={(e) =>
                          patchDraft("heroTitleOverride", e.target.value)
                        }
                        placeholder={draft.activeDropTitle}
                        suppressHydrationWarning
                        className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[13px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                        HERO SUBTITLE
                      </label>
                      <textarea
                        rows={3}
                        value={draft.heroSubtitle}
                        onChange={(e) =>
                          patchDraft("heroSubtitle", e.target.value)
                        }
                        suppressHydrationWarning
                        className="w-full p-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] text-[13px] leading-relaxed focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          PRIMARY CTA LABEL
                        </label>
                        <input
                          type="text"
                          value={draft.heroCtaPrimary}
                          onChange={(e) =>
                            patchDraft("heroCtaPrimary", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          SECONDARY CTA LABEL
                        </label>
                        <input
                          type="text"
                          value={draft.heroCtaSecondary}
                          onChange={(e) =>
                            patchDraft("heroCtaSecondary", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                        FOOTER TAGLINE
                      </label>
                      <input
                        type="text"
                        value={draft.footerTagline}
                        onChange={(e) =>
                          patchDraft("footerTagline", e.target.value)
                        }
                        suppressHydrationWarning
                        className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>
                  </section>

                  {/* 3. Drop & Core Collection Controls */}
                  <section className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-6 space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E7]">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#000000]" />
                        <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                          DROP & CORE COLLECTION CONTROLS
                        </h2>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        ACCESS & SCHEDULE
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          DROP PHASE
                        </label>
                        <select
                          value={draft.dropPhase}
                          onChange={(e) =>
                            patchDraft(
                              "dropPhase",
                              e.target.value as StoreDropPhase
                            )
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        >
                          <option value="waitlist">WAITLIST</option>
                          <option value="live">LIVE</option>
                          <option value="core_early">CORE EARLY</option>
                          <option value="sold_out">SOLD OUT</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          ACTIVE DROP NUMBER
                        </label>
                        <input
                          type="text"
                          value={draft.activeDropNumber}
                          onChange={(e) =>
                            patchDraft("activeDropNumber", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          ACTIVE DROP TITLE
                        </label>
                        <input
                          type="text"
                          value={draft.activeDropTitle}
                          onChange={(e) =>
                            patchDraft("activeDropTitle", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          DROP LAUNCH DATE
                        </label>
                        <input
                          type="datetime-local"
                          value={isoToDatetimeLocal(draft.dropLaunchDate)}
                          onChange={(e) =>
                            patchDraft(
                              "dropLaunchDate",
                              datetimeLocalToIso(
                                e.target.value,
                                draft.dropLaunchDate
                              )
                            )
                          }
                          suppressHydrationWarning
                          className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                        />
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => patchDraft("dropLaunchDate", "")}
                            className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                          >
                            Clear Date
                          </button>
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() =>
                              patchDraft(
                                "dropLaunchDate",
                                new Date(
                                  Date.now() + 3 * 86400 * 1000
                                ).toISOString()
                              )
                            }
                            className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                          >
                            +3 Days
                          </button>
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() =>
                              patchDraft(
                                "dropLaunchDate",
                                new Date(
                                  Date.now() + 7 * 86400 * 1000
                                ).toISOString()
                              )
                            }
                            className="h-7 cursor-pointer rounded-[2px] border border-[#E5E5E7] bg-[#F8F8F9] px-2.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#000000] hover:border-[#000000]"
                          >
                            +7 Days
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
                          CORE BUNDLE SAVINGS (INR)
                        </label>
                        <div className="flex items-center gap-2.5">
                          <input
                            type="number"
                            min={0}
                            max={25000}
                            value={draft.coreStore.bundleDiscountInr}
                            onChange={(e) =>
                              patchDraft("coreStore", {
                                ...draft.coreStore,
                                bundleDiscountInr: Math.max(
                                  0,
                                  Math.min(25000, Number(e.target.value) || 0)
                                ),
                              })
                            }
                            suppressHydrationWarning
                            className="w-28 h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[13px] tabular-nums focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                          />
                          <span className="font-mono text-[11px] text-[#666666]">
                            Hoodie / Sweatshirt + Jogger set
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* KNITX CORE Sub-Panel */}
                    <div className="p-4 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-syne text-[13px] font-extrabold uppercase">
                            KNITX CORE WARDROBE
                          </div>
                          <div className="text-[12px] text-[#666666]">
                            Minimalist mineral-colorway essentials with subtle
                            signature KNITX branding.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            patchDraft("coreEnabled", !draft.coreEnabled)
                          }
                          suppressHydrationWarning
                          className={`h-8 px-3 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] border cursor-pointer ${
                            draft.coreEnabled
                              ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                              : "bg-[#FFFFFF] text-[#666666] border-[#E5E5E7]"
                          }`}
                        >
                          {draft.coreEnabled ? "ENABLED" : "HIDDEN"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                            CORE TITLE
                          </label>
                          <input
                            type="text"
                            value={draft.coreTitle}
                            onChange={(e) =>
                              patchDraft("coreTitle", e.target.value)
                            }
                            suppressHydrationWarning
                            className="w-full h-9 px-3 bg-[#FFFFFF] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[12px] focus:outline-none focus:border-[#000000]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                            CORE ACCESS MODE
                          </label>
                          <select
                            value={draft.coreAccessMode}
                            onChange={(e) =>
                              patchDraft(
                                "coreAccessMode",
                                e.target.value as CoreAccessMode
                              )
                            }
                            suppressHydrationWarning
                            className="w-full h-9 px-3 bg-[#FFFFFF] border border-[#E5E5E7] rounded-[2px] font-mono text-[11px] focus:outline-none focus:border-[#000000]"
                          >
                            <option value="community">
                              Drop 1 & Community Accounts
                            </option>
                            <option value="open">Open</option>
                            <option value="locked">
                              Admitted Drop Accounts Only
                            </option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                          CORE SUBTITLE
                        </label>
                        <textarea
                          rows={2}
                          value={draft.coreSubtitle}
                          onChange={(e) =>
                            patchDraft("coreSubtitle", e.target.value)
                          }
                          suppressHydrationWarning
                          className="w-full p-2.5 bg-[#FFFFFF] border border-[#E5E5E7] rounded-[2px] text-[12px] leading-relaxed focus:outline-none focus:border-[#000000]"
                        />
                      </div>

                      <div className="flex items-start gap-2.5 p-3 bg-[#FFFFFF] border border-emerald-200 rounded-[2px]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                            ACCOUNT-BASED ACCESS ACTIVE
                          </div>
                          <p className="text-[12px] text-[#000000] leading-snug">
                            Account-Based Access Active — Admitted accounts
                            unlock Drops &amp; Core automatically upon sign-in,
                            with no access codes required.
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 4. Section Visibility Toggles */}
                  <section className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-6">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E5E7]">
                      <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                        SECTION VISIBILITY TOGGLES
                      </h2>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        STOREFRONT MODULES
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(
                        [
                          {
                            key: "showVoteSection",
                            label: "Community Vote",
                            desc: "Drop 002 ballot",
                          },
                          {
                            key: "showSubmitSection",
                            label: "Creator Submissions",
                            desc: "Open design portal",
                          },
                          {
                            key: "showAtelierSection",
                            label: "The Atelier",
                            desc: "Craft & manifesto",
                          },
                        ] as const
                      ).map((item) => {
                        const enabled = draft[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => patchDraft(item.key, !enabled)}
                            suppressHydrationWarning
                            className={`p-4 border rounded-[2px] text-left transition-colors cursor-pointer ${
                              enabled
                                ? "border-[#000000] bg-[#FFFFFF]"
                                : "border-[#E5E5E7] bg-[#F8F8F9] opacity-75"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                                {enabled ? "VISIBLE" : "HIDDEN"}
                              </span>
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{
                                  backgroundColor: enabled
                                    ? draft.accentColor
                                    : "#D4D4D8",
                                }}
                              />
                            </div>
                            <div className="text-[13px] font-semibold text-[#000000]">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-[#666666]">
                              {item.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>

                {/* Right Sticky Live Interactive Mini-Preview */}
                <div className="xl:col-span-5 xl:sticky xl:top-24">
                  <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] overflow-hidden">
                    {/* Browser Frame Bar */}
                    <div className="px-4 py-2.5 bg-[#F8F8F9] border-b border-[#E5E5E7] flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8]" />
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        LIVE STOREFRONT PREVIEW
                      </div>
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: draft.accentColor }}
                      />
                    </div>

                    {/* Preview Viewport */}
                    <div className="bg-[#FFFFFF] text-[#000000]">
                      {/* Announcement Banner */}
                      {draft.announcementEnabled && (
                        <div
                          className="px-3 py-1.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-[#FFFFFF] truncate"
                          style={{ backgroundColor: draft.accentColor }}
                        >
                          {draft.announcementText || "ANNOUNCEMENT BAR"}
                        </div>
                      )}

                      {/* Mini Navbar */}
                      <div className="px-4 h-11 border-b border-[#E5E5E7] flex items-center justify-between">
                        <span className="font-syne text-[13px] font-extrabold uppercase tracking-tight">
                          {draft.brandName || "KNITX"}
                        </span>
                        <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#666666]">
                          <span className="text-[#000000] font-semibold">
                            DROP
                          </span>
                          {draft.coreEnabled && <span>CORE</span>}
                          {draft.showVoteSection && <span>VOTE</span>}
                          {draft.showSubmitSection && <span>SUBMIT</span>}
                          {draft.showAtelierSection && <span>ATELIER</span>}
                        </div>
                        <span className="font-mono text-[9px] uppercase px-2 py-0.5 bg-[#000000] text-[#FFFFFF] rounded-[2px]">
                          BAG (0)
                        </span>
                      </div>

                      {/* Mini Hero */}
                      <div className="p-6 border-b border-[#E5E5E7] bg-[#F8F8F9]/60">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#666666] truncate">
                            {draft.heroEyebrow}
                          </span>
                          <span
                            className="shrink-0 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] rounded-[2px]"
                            style={{ backgroundColor: draft.accentColor }}
                          >
                            {draft.dropPhase.replace("_", " ")}
                          </span>
                        </div>

                        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#666666] mb-1">
                          {draft.activeDropNumber}
                        </div>

                        <h3 className="font-syne text-[22px] font-extrabold uppercase tracking-tight leading-[1.05] text-[#000000] mb-2.5">
                          {draft.heroTitleOverride.trim() ||
                            draft.activeDropTitle}
                        </h3>

                        <p className="text-[11px] leading-relaxed text-[#666666] mb-5 line-clamp-3">
                          {draft.heroSubtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3.5 py-2 bg-[#000000] text-[#FFFFFF] font-mono text-[9px] font-semibold uppercase tracking-[0.16em] rounded-[2px]">
                            {draft.heroCtaPrimary || "JOIN WAITLIST"}
                          </span>
                          <span
                            className="px-3.5 py-2 border font-mono text-[9px] font-semibold uppercase tracking-[0.16em] rounded-[2px] bg-[#FFFFFF]"
                            style={{
                              borderColor: draft.accentColor,
                              color: draft.accentColor,
                            }}
                          >
                            {draft.heroCtaSecondary || "ENTER DROP"}
                          </span>
                        </div>
                      </div>

                      {/* Mini Lookbook Grid Reflecting 3 vs 4 Columns */}
                      <div className="p-5 border-b border-[#E5E5E7]">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#666666]">
                            LOOKBOOK GRID · {draft.gridColumns} COLUMNS
                          </span>
                          <span className="font-mono text-[9px] text-[#666666]">
                            {products.length} PIECES
                          </span>
                        </div>
                        <div
                          className={`grid gap-2 ${
                            draft.gridColumns === 3
                              ? "grid-cols-3"
                              : "grid-cols-4"
                          }`}
                        >
                          {products.slice(0, draft.gridColumns).map((p) => (
                            <div
                              key={p._id}
                              className="border border-[#E5E5E7] bg-[#F8F8F9] overflow-hidden"
                            >
                              <div className="aspect-[3/4] bg-[#EFEFF1] relative overflow-hidden">
                                <img
                                  src={p.imageUrl}
                                  alt={p.title}
                                  className="w-full h-full object-cover"
                                />
                                <span
                                  className="absolute top-1 left-1 px-1 py-0.5 font-mono text-[7px] uppercase text-[#FFFFFF]"
                                  style={{
                                    backgroundColor:
                                      p.tier === "one-of-one"
                                        ? draft.accentColor
                                        : "#000000",
                                  }}
                                >
                                  {p.tier === "one-of-one" ? "1/1" : "BATCH"}
                                </span>
                              </div>
                              <div className="p-1.5">
                                <div className="font-mono text-[8px] font-semibold truncate">
                                  {p.serialCode}
                                </div>
                                <div className="font-mono text-[8px] text-[#666666] tabular-nums">
                                  {formatInr(p.priceInr)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Mini KNITX CORE Strip */}
                      {draft.coreEnabled && (
                        <div className="px-5 py-3.5 border-b border-[#E5E5E7] bg-[#F8F8F9] flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-syne text-[11px] font-extrabold uppercase truncate">
                              {draft.coreTitle}
                            </div>
                            <div className="font-mono text-[9px] text-[#666666] truncate">
                              Standalone ·{" "}
                              {formatCoreAccessModeLabel(draft.coreAccessMode)}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {draft.coreStore.palette
                              .filter((c) => c.active)
                              .slice(0, 8)
                              .map((c) => (
                                <span
                                  key={c.id}
                                  className="w-3 h-3 rounded-full border border-black/15"
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Mini Footer */}
                      <div className="px-5 py-3 bg-[#000000] text-[#FFFFFF] flex items-center justify-between gap-2">
                        <span className="font-syne text-[10px] font-bold uppercase">
                          {draft.brandName || "KNITX"}
                        </span>
                        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/70 truncate">
                          {draft.footerTagline}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <ThemesTab draft={draft} patchDraft={patchDraft} />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* CATALOG WORKSPACE (CORE WARDROBE + DROPS & PRIVÉ)                */}
          {/* ================================================================ */}
          {activeTab === "catalog" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <AdminSegmentedTabs
                  value={catalogSubTab}
                  onChange={setCatalogSubTab}
                  tabs={[
                    {
                      id: "core",
                      label: "Core Wardrobe",
                      count: coreGarments.length,
                    },
                    {
                      id: "drops",
                      label: "Drops & Privé",
                      count: products.length,
                    },
                  ]}
                />
                <span className="font-mono text-xs text-[#6B6B73]">
                  Global GSM: {draft.coreStore?.gsmRangeLabel || "240–460 GSM"}
                </span>
              </div>

              {catalogSubTab === "core" && (
                <CoreCatalogTab
                  draft={draft}
                  patchDraft={patchDraft}
                  initialGarments={coreGarments}
                  adminCode={adminCode}
                  onSyncCoreGarment={async (mode, payload) => {
                    const action =
                      mode === "create"
                        ? "create_core_garment"
                        : mode === "delete"
                          ? "delete_core_garment"
                          : "update_core_garment";
                    const res = await postAdminAction(action, payload);
                    if (res.ok) {
                      pushToast(
                        "success",
                        mode === "delete"
                          ? "Core garment deleted."
                          : res.data.persistedToStudio
                            ? "Core garment synced to Sanity CMS."
                            : "Core garment updated in storefront config."
                      );
                    } else {
                      pushToast("error", res.data.error || "Core garment sync failed.");
                    }
                    return {
                      ok: res.ok,
                      persistedToStudio: res.data.persistedToStudio,
                      garment: (res.data as { garment?: CoreGarment }).garment,
                    };
                  }}
                />
              )}

              {catalogSubTab === "drops" && (
                <div className="space-y-6">
                  {/* Active Drop Editor Bar */}
                  <form
                    onSubmit={handleUpdateActiveDrop}
                    className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-syne text-[14px] font-extrabold uppercase tracking-tight">
                      ACTIVE DROP CAMPAIGN EDITOR
                    </h2>
                    <p className="text-[12px] text-[#666666]">
                      Synchronizes active drop header, launch countdown, and
                      release phase
                    </p>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    ID: {drop._id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                      DROP NUMBER
                    </label>
                    <input
                      type="text"
                      value={dropDraft.dropNumber}
                      onChange={(e) =>
                        setDropDraft((p) => ({
                          ...p,
                          dropNumber: e.target.value,
                        }))
                      }
                      suppressHydrationWarning
                      className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                      DROP TITLE
                    </label>
                    <input
                      type="text"
                      value={dropDraft.title}
                      onChange={(e) =>
                        setDropDraft((p) => ({ ...p, title: e.target.value }))
                      }
                      suppressHydrationWarning
                      className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                      CAMPAIGN PHASE
                    </label>
                    <select
                      value={dropDraft.phase}
                      onChange={(e) =>
                        setDropDraft((p) => ({
                          ...p,
                          phase: e.target.value as DropPhase,
                        }))
                      }
                      suppressHydrationWarning
                      className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                    >
                      <option value="teaser">TEASER</option>
                      <option value="voting">VOTING</option>
                      <option value="waitlist">WAITLIST</option>
                      <option value="live">LIVE</option>
                      <option value="sold_out">SOLD OUT</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                      LAUNCH DATE
                    </label>
                    <input
                      type="datetime-local"
                      value={isoToDatetimeLocal(dropDraft.launchDate)}
                      onChange={(e) =>
                        setDropDraft((p) => ({
                          ...p,
                          launchDate: datetimeLocalToIso(
                            e.target.value,
                            p.launchDate
                          ),
                        }))
                      }
                      suppressHydrationWarning
                      className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busyAction === "update_drop"}
                    suppressHydrationWarning
                    className="h-10 px-4 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {busyAction === "update_drop" ? "SAVING..." : "UPDATE DROP"}
                  </button>
                </div>
              </form>

              {/* Garment Inventory Table */}
              <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] overflow-hidden">
                <div className="p-5 border-b border-[#E5E5E7] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={catalogQuery}
                        onChange={(e) => setCatalogQuery(e.target.value)}
                        placeholder="Search serial, title, fabric..."
                        suppressHydrationWarning
                        className="h-9 pl-9 pr-3 w-64 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div className="inline-flex border border-[#E5E5E7] bg-[#F8F8F9] p-0.5 rounded-[2px]">
                      {(
                        [
                          { id: "all", label: "ALL" },
                          { id: "one-of-one", label: "1-OF-1" },
                          { id: "small-batch", label: "SMALL-BATCH" },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCatalogTierFilter(t.id)}
                          suppressHydrationWarning
                          className={`px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[2px] cursor-pointer ${
                            catalogTierFilter === t.id
                              ? "bg-[#000000] text-[#FFFFFF]"
                              : "text-[#666666] hover:text-[#000000]"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openCreateGarmentDrawer}
                    suppressHydrationWarning
                    className="h-9 px-4 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>NEW GARMENT</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E5E7] bg-[#F8F8F9] font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        <th className="py-3 px-4 font-medium">GARMENT</th>
                        <th className="py-3 px-4 font-medium">SERIAL</th>
                        <th className="py-3 px-4 font-medium">TIER</th>
                        <th className="py-3 px-4 font-medium">PRICE</th>
                        <th className="py-3 px-4 font-medium">STOCK</th>
                        <th className="py-3 px-4 font-medium">GSM</th>
                        <th className="py-3 px-4 font-medium">MYSTERY VEIL</th>
                        <th className="py-3 px-4 font-medium text-right">
                          EDIT
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E7] text-[13px]">
                      {filteredProducts.map((product) => (
                        <tr
                          key={product._id}
                          className="hover:bg-[#F8F8F9]/60 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={product.imageUrl}
                                alt={product.title}
                                className="w-10 h-12 object-cover border border-[#E5E5E7] bg-[#F8F8F9] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-[#000000] truncate max-w-[240px]">
                                  {product.title}
                                </div>
                                <div className="text-[11px] text-[#666666] truncate max-w-[240px]">
                                  {product.fabric}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#000000]">
                            {product.serialCode}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className="inline-flex px-2 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em]"
                              style={
                                product.tier === "one-of-one"
                                  ? {
                                      backgroundColor: draft.accentColor,
                                      color: "#FFFFFF",
                                    }
                                  : {
                                      backgroundColor: "#F8F8F9",
                                      color: "#000000",
                                      border: "1px solid #E5E5E7",
                                    }
                              }
                            >
                              {product.tier === "one-of-one"
                                ? "1-OF-1"
                                : "SMALL-BATCH"}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] font-semibold tabular-nums">
                            {formatInr(product.priceInr)}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] tabular-nums">
                            <span
                              className={
                                product.remainingUnits <= 1
                                  ? "text-[#E11D2E] font-semibold"
                                  : "text-[#000000]"
                              }
                            >
                              {product.remainingUnits}
                            </span>
                            <span className="text-[#666666]">
                              /{product.totalUnits}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-[#666666]">
                            {product.gsmWeight}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => void handleToggleVeil(product)}
                              disabled={busyAction === `veil-${product._id}`}
                              suppressHydrationWarning
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                                product.isMystery
                                  ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                                  : "bg-[#FFFFFF] text-[#000000] border-[#E5E5E7] hover:border-[#000000]"
                              }`}
                            >
                              {product.isMystery ? (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>VEILED</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>REVEALED</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openEditGarmentDrawer(product)}
                              suppressHydrationWarning
                              className="px-3 py-1 border border-[#E5E5E7] hover:border-[#000000] rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000] transition-colors cursor-pointer"
                            >
                              EDIT
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* AUDIENCE & CRM WORKSPACE                                         */}
          {/* ================================================================ */}
          {activeTab === "audience" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <AdminSegmentedTabs
                  value={audienceSubTab}
                  onChange={setAudienceSubTab}
                  tabs={[
                    { id: "analytics", label: "Insights & CRM" },
                    {
                      id: "waitlist",
                      label: "Waitlist & Offers",
                      count: metrics.totalWaitlist,
                    },
                    {
                      id: "ballot",
                      label: "Ballot & Residency",
                      count: metrics.pendingSubmissions || undefined,
                    },
                  ]}
                />
                <span className="text-xs text-[#6B6B73]">
                  {metrics.admittedCount} admitted · {metrics.queuedCount} queued
                </span>
              </div>

              {audienceSubTab === "analytics" && (
                <AnalyticsTab adminCode={adminCode} />
              )}

              {audienceSubTab === "waitlist" && (
                <div className="space-y-6">
                  {/* Summary Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                      <div className="text-xs font-medium text-[#6B6B73]">
                        Total Registered
                      </div>
                      <div className="font-mono text-2xl font-semibold tabular-nums mt-1 text-[#111114]">
                    {metrics.totalWaitlist}
                  </div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    CURRENTLY QUEUED
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums mt-1">
                    {metrics.queuedCount}
                  </div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    ADMITTED
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums mt-1">
                    {metrics.admittedCount}
                  </div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    ADMISSION RATIO
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums mt-1">
                    {metrics.admitRate}%
                  </div>
                </div>
              </div>

              {/* Queue Table Card */}
              <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] overflow-hidden">
                <div className="p-5 border-b border-[#E5E5E7] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={waitlistQuery}
                        onChange={(e) => setWaitlistQuery(e.target.value)}
                        placeholder="Search name, email, queue #..."
                        suppressHydrationWarning
                        className="h-9 pl-9 pr-3 w-64 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div className="inline-flex border border-[#E5E5E7] bg-[#F8F8F9] p-0.5 rounded-[2px]">
                      {(
                        [
                          { id: "all", label: "ALL" },
                          { id: "queued", label: "QUEUED" },
                          { id: "admitted", label: "ADMITTED" },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setWaitlistFilter(st.id)}
                          suppressHydrationWarning
                          className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[2px] cursor-pointer ${
                            waitlistFilter === st.id
                              ? "bg-[#000000] text-[#FFFFFF]"
                              : "text-[#666666] hover:text-[#000000]"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportWaitlistCsv}
                      suppressHydrationWarning
                      className="h-9 px-3.5 border border-[#E5E5E7] bg-[#FFFFFF] hover:border-[#000000] rounded-[2px] inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>EXPORT CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleAdmitBatch(5)}
                      disabled={busyAction === "admit_batch"}
                      suppressHydrationWarning
                      className="h-9 px-4 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      GRANT ACCESS TO NEXT 5
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E5E7] bg-[#F8F8F9] font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        <th className="py-3 px-4 font-medium">QUEUE #</th>
                        <th className="py-3 px-4 font-medium">COLLECTOR</th>
                        <th className="py-3 px-4 font-medium">JOINED</th>
                        <th className="py-3 px-4 font-medium">STATUS</th>
                        <th className="py-3 px-4 font-medium">ACCOUNT ACCESS</th>
                        <th className="py-3 px-4 font-medium text-right">
                          ADMISSION
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E7] text-[13px]">
                      {filteredWaitlist.map((entry) => {
                        const admitted = isAdmittedStatus(entry.status);
                        return (
                          <tr
                            key={entry._id}
                            className="hover:bg-[#F8F8F9]/60 transition-colors"
                          >
                            <td className="py-3 px-4 font-mono text-[12px] font-semibold tabular-nums text-[#000000]">
                              #{entry.position}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-[#000000]">
                                {entry.name}
                              </div>
                              <div className="font-mono text-[11px] text-[#666666]">
                                {entry.email}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-[#666666]">
                              {formatShortDate(entry.joinedAt, mounted)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                  admitted
                                    ? "bg-[#000000] text-[#FFFFFF]"
                                    : "bg-[#F8F8F9] text-[#666666] border border-[#E5E5E7]"
                                }`}
                              >
                                {admitted ? "ADMITTED" : "QUEUED"}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                  admitted
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-[#F8F8F9] text-[#666666] border border-[#E5E5E7]"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    admitted ? "bg-emerald-600" : "bg-[#999999]"
                                  }`}
                                />
                                <span>
                                  {admitted
                                    ? "AUTO-UNLOCKED"
                                    : "PENDING ACCESS"}
                                </span>
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {admitted ? (
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-[2px]">
                                  <Check className="w-3 h-3" />
                                  <span>ACCESS GRANTED</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void handleAdmitSingle(entry)}
                                  disabled={
                                    busyAction === `admit-${entry._id}`
                                  }
                                  suppressHydrationWarning
                                  className="px-3 py-1.5 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  GRANT ACCOUNT ACCESS
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {filteredWaitlist.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 text-center font-mono text-[12px] text-[#666666]"
                          >
                            No collectors match the current search or filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

                  <div className="pt-2">
                    <OffersGamesTab
                      draft={draft}
                      adminCode={adminCode}
                      patchDraft={patchDraft}
                    />
                  </div>
                </div>
              )}

              {audienceSubTab === "ballot" && (
                <div className="space-y-6">
                  {/* Top: Live Community Ballot Standings */}
                  <div className="bg-[#FFFFFF] border border-[#E8E8EC] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#ECECF0]">
                      <div>
                        <h2 className="text-sm font-semibold text-[#111114]">
                          Live Community Ballot Standings
                        </h2>
                        <p className="text-xs text-[#6B6B73]">
                          Real-time tallies determining the next Drop production
                      slate
                    </p>
                  </div>
                  <div className="font-mono text-[12px] tabular-nums bg-[#F8F8F9] border border-[#E5E5E7] px-3 py-1.5 rounded-[2px]">
                    {metrics.totalVotes.toLocaleString("en-IN")} TOTAL VOTES
                  </div>
                </div>

                <div className="space-y-4">
                  {sortedBallot.map((candidate, idx) => {
                    const share =
                      metrics.totalVotes > 0
                        ? Math.round(
                            (candidate.votesCount / metrics.totalVotes) * 100
                          )
                        : 0;
                    const isLeader = idx === 0;
                    return (
                      <div
                        key={candidate._id}
                        className="p-4 border border-[#E5E5E7] bg-[#F8F8F9]/50 rounded-[2px]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-7 h-7 shrink-0 rounded-[2px] flex items-center justify-center font-mono text-[11px] font-semibold"
                              style={
                                isLeader
                                  ? {
                                      backgroundColor: draft.accentColor,
                                      color: "#FFFFFF",
                                    }
                                  : {
                                      backgroundColor: "#FFFFFF",
                                      color: "#000000",
                                      border: "1px solid #E5E5E7",
                                    }
                              }
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <img
                              src={candidate.imageUrl}
                              alt={candidate.title}
                              className="w-10 h-10 object-cover border border-[#E5E5E7] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-syne text-[13px] font-bold uppercase truncate">
                                  {candidate.title}
                                </span>
                                <span className="font-mono text-[10px] text-[#666666]">
                                  {candidate.code}
                                </span>
                              </div>
                              <div className="font-mono text-[11px] text-[#666666]">
                                {candidate.creatorName} ({candidate.creatorHandle}
                                ) ·{" "}
                                {candidate.tierSuggestion === "one-of-one"
                                  ? "1-OF-1"
                                  : "SMALL-BATCH"}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-baseline gap-3 shrink-0 font-mono tabular-nums">
                            <span className="text-[16px] font-semibold text-[#000000]">
                              {candidate.votesCount.toLocaleString("en-IN")}
                            </span>
                            <span className="text-[11px] text-[#666666] w-10 text-right">
                              {share}%
                            </span>
                          </div>
                        </div>

                        <div className="h-1.5 w-full bg-[#E5E5E7] overflow-hidden">
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${Math.max(2, share)}%`,
                              backgroundColor: isLeader
                                ? draft.accentColor
                                : "#000000",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom: Creator Submissions Moderation Queue */}
              <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] overflow-hidden">
                <div className="p-5 border-b border-[#E5E5E7] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-syne text-[15px] font-extrabold uppercase tracking-tight">
                      CREATOR SUBMISSIONS MODERATION QUEUE
                    </h2>
                    <p className="text-[12px] text-[#666666]">
                      Promote community designs to the live ballot or greenlight
                      for studio sampling
                    </p>
                  </div>

                  <div className="inline-flex border border-[#E5E5E7] bg-[#F8F8F9] p-0.5 rounded-[2px]">
                    {(
                      [
                        { id: "all", label: "ALL" },
                        { id: "pending", label: "PENDING" },
                        { id: "approved_for_vote", label: "ON BALLOT" },
                        { id: "selected", label: "SELECTED" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSubmissionFilter(f.id)}
                        suppressHydrationWarning
                        className={`px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[2px] cursor-pointer ${
                          submissionFilter === f.id
                            ? "bg-[#000000] text-[#FFFFFF]"
                            : "text-[#666666] hover:text-[#000000]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-[#E5E5E7]">
                  {filteredSubmissions.map((sub) => (
                    <div
                      key={sub._id}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8F8F9]/50 transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <img
                          src={sub.imageUrl || "/images/look-batch-hoodie.jpg"}
                          alt={sub.title}
                          className="w-16 h-20 object-cover border border-[#E5E5E7] bg-[#F8F8F9] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-syne text-[14px] font-extrabold uppercase">
                              {sub.title}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                sub.status === "selected"
                                  ? "bg-[#000000] text-[#FFFFFF]"
                                  : sub.status === "approved_for_vote"
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-[#F8F8F9] text-[#666666] border border-[#E5E5E7]"
                              }`}
                            >
                              {sub.status === "selected"
                                ? "SELECTED FOR PRODUCTION"
                                : sub.status === "approved_for_vote"
                                  ? "ON BALLOT"
                                  : "PENDING REVIEW"}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-[#666666] mb-1.5">
                            {sub.creatorName} ({sub.creatorHandle}) ·{" "}
                            {sub.category} ·{" "}
                            {formatShortDate(sub.createdAt, mounted)}
                          </div>
                          <p className="text-[12px] text-[#666666] max-w-2xl leading-relaxed">
                            {sub.craftsmanshipNotes}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handlePromoteSubmission(sub)}
                          disabled={
                            sub.status === "approved_for_vote" ||
                            busyAction === `promote-${sub._id}`
                          }
                          suppressHydrationWarning
                          className="h-9 px-3.5 border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer disabled:opacity-40"
                        >
                          APPROVE FOR BALLOT
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateSubmissionStatus(sub, "selected")
                          }
                          disabled={
                            sub.status === "selected" ||
                            busyAction === `sub-status-${sub._id}`
                          }
                          suppressHydrationWarning
                          className="h-9 px-3.5 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer disabled:opacity-40"
                        >
                          SELECT FOR PRODUCTION
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* ORDERS WORKSPACE                                                 */}
          {/* ================================================================ */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Pipeline Stage Selector Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderStageFilter("all")}
                  suppressHydrationWarning
                  className={`p-3.5 border rounded-[3px] text-left transition-colors cursor-pointer ${
                    orderStageFilter === "all"
                      ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                      : "bg-[#FFFFFF] text-[#000000] border-[#E5E5E7] hover:border-[#000000]"
                  }`}
                >
                  <div
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                      orderStageFilter === "all"
                        ? "text-white/70"
                        : "text-[#666666]"
                    }`}
                  >
                    ALL ORDERS
                  </div>
                  <div className="font-mono text-xl font-semibold tabular-nums mt-1">
                    {orders.length}
                  </div>
                </button>

                {PRODUCTION_STAGES.map((stage) => {
                  const count = orders.filter((o) => o.status === stage).length;
                  const active = orderStageFilter === stage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => setOrderStageFilter(stage)}
                      suppressHydrationWarning
                      className={`p-3.5 border rounded-[3px] text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                          : "bg-[#FFFFFF] text-[#000000] border-[#E5E5E7] hover:border-[#000000]"
                      }`}
                    >
                      <div
                        className={`font-mono text-[10px] uppercase tracking-[0.12em] truncate ${
                          active ? "text-white/70" : "text-[#666666]"
                        }`}
                      >
                        {stage}
                      </div>
                      <div className="font-mono text-xl font-semibold tabular-nums mt-1">
                        {count}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Studio Cut-to-Order Fulfillment Board */}
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const stageIdx = PRODUCTION_STAGES.indexOf(order.status);
                  return (
                    <div
                      key={order._id}
                      className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] p-5"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#E5E5E7]">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-[14px] font-semibold text-[#000000]">
                              {order.orderNumber}
                            </span>
                            <span className="font-mono text-[11px] text-[#666666]">
                              {formatShortDate(order.createdAt, mounted)}
                            </span>
                            {order.paymentId && (
                              <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#F8F8F9] border border-[#E5E5E7] text-[#666666] rounded-[2px]">
                                CHECKOUT REF: {order.paymentId}
                              </span>
                            )}
                          </div>
                          <div className="text-[13px] font-medium text-[#000000]">
                            {order.customerName}{" "}
                            <span className="font-mono text-[12px] text-[#666666]">
                              · {order.customerEmail}
                            </span>
                          </div>
                          <div className="text-[12px] text-[#666666]">
                            Dispatch Address: {order.shippingAddress}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <div className="text-left lg:text-right">
                            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                              ORDER TOTAL
                            </div>
                            <div className="font-mono text-[18px] font-semibold tabular-nums text-[#000000]">
                              {formatInr(order.totalAmountInr)}
                            </div>
                          </div>

                          <div>
                            <label className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#666666] mb-1">
                              PRODUCTION STAGE
                            </label>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                void handleOrderStageChange(
                                  order,
                                  e.target.value as ProductionStage
                                )
                              }
                              disabled={busyAction === `order-${order._id}`}
                              suppressHydrationWarning
                              className="h-9 px-3 bg-[#F8F8F9] border border-[#000000] rounded-[2px] font-mono text-[11px] font-semibold uppercase text-[#000000] focus:outline-none cursor-pointer"
                            >
                              {PRODUCTION_STAGES.map((stage) => (
                                <option key={stage} value={stage}>
                                  {stage}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Ordered Items */}
                      <div className="py-3.5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order._id}-item-${idx}`}
                            className="px-3 py-2 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] flex items-center justify-between gap-2 text-[12px]"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#000000]">
                                {item.title}
                              </span>
                              <span className="font-mono text-[11px] text-[#666666] ml-2">
                                {item.serialCode ? `${item.serialCode} · ` : ""}
                                Size {item.size} × {item.quantity}
                              </span>
                            </div>
                            <span className="font-mono font-semibold tabular-nums shrink-0">
                              {formatInr(item.priceInr * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* 5-Stage Atelier Progress Rail */}
                      <div className="pt-2 grid grid-cols-5 gap-1.5">
                        {PRODUCTION_STAGES.map((stage, idx) => {
                          const completed = idx <= stageIdx;
                          return (
                            <button
                              key={stage}
                              type="button"
                              onClick={() =>
                                void handleOrderStageChange(order, stage)
                              }
                              suppressHydrationWarning
                              className="text-left group cursor-pointer"
                            >
                              <div
                                className="h-1.5 w-full mb-1.5 transition-colors"
                                style={{
                                  backgroundColor: completed
                                    ? idx === stageIdx
                                      ? draft.accentColor
                                      : "#000000"
                                    : "#E5E5E7",
                                }}
                              />
                              <span
                                className={`block font-mono text-[9px] uppercase tracking-[0.1em] truncate ${
                                  completed
                                    ? "text-[#000000] font-semibold"
                                    : "text-[#666666] group-hover:text-[#000000]"
                                }`}
                              >
                                {stage}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {filteredOrders.length === 0 && (
                  <div className="bg-[#FFFFFF] border border-[#E5E5E7] rounded-[3px] py-12 text-center font-mono text-[12px] text-[#666666]">
                    No studio orders currently in {orderStageFilter}.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* SLIDE-OVER GARMENT EDITOR / CREATOR DRAWER                           */}
      {/* ==================================================================== */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]">
          <div className="w-full max-w-[520px] bg-[#FFFFFF] border-l border-[#E5E5E7] h-full flex flex-col">
            <div className="h-16 px-6 border-b border-[#E5E5E7] flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-syne text-[15px] font-extrabold uppercase tracking-tight">
                  {drawerMode === "edit"
                    ? "EDIT GARMENT ARCHIVE"
                    : "NEW GARMENT PIECE"}
                </h2>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  {garmentForm.serialCode || "NEW SERIAL"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                suppressHydrationWarning
                className="w-8 h-8 border border-[#E5E5E7] hover:border-[#000000] rounded-[2px] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveGarment}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              {/* Live Image Preview */}
              <div className="flex items-center gap-4 p-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px]">
                <img
                  src={garmentForm.imageUrl || "/images/look-batch-hoodie.jpg"}
                  alt="Garment preview"
                  className="w-16 h-20 object-cover border border-[#E5E5E7] bg-[#FFFFFF] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666] mb-1.5">
                    QUICK STUDIO IMAGE PRESETS
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() =>
                          setGarmentForm((prev) => ({
                            ...prev,
                            imageUrl: preset.url,
                          }))
                        }
                        suppressHydrationWarning
                        className={`px-2 py-0.5 font-mono text-[9px] uppercase rounded-[2px] border cursor-pointer ${
                          garmentForm.imageUrl === preset.url
                            ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                            : "bg-[#FFFFFF] text-[#666666] border-[#E5E5E7] hover:border-[#000000]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                  GARMENT TITLE
                </label>
                <input
                  type="text"
                  required
                  value={garmentForm.title}
                  onChange={(e) =>
                    setGarmentForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="E.G. BASALT STRUCTURE BOMBER"
                  suppressHydrationWarning
                  className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-syne font-bold uppercase text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    SERIAL CODE
                  </label>
                  <input
                    type="text"
                    required
                    value={garmentForm.serialCode}
                    onChange={(e) =>
                      setGarmentForm((p) => ({
                        ...p,
                        serialCode: e.target.value.toUpperCase(),
                      }))
                    }
                    suppressHydrationWarning
                    className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    PRICE (INR)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={garmentForm.priceInr}
                    onChange={(e) =>
                      setGarmentForm((p) => ({
                        ...p,
                        priceInr: Number(e.target.value) || 0,
                      }))
                    }
                    suppressHydrationWarning
                    className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] tabular-nums focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    TIER
                  </label>
                  <select
                    value={garmentForm.tier}
                    onChange={(e) => {
                      const nextTier = e.target.value as ProductTier;
                      setGarmentForm((p) => ({
                        ...p,
                        tier: nextTier,
                        totalUnits: nextTier === "one-of-one" ? 1 : p.totalUnits,
                        remainingUnits:
                          nextTier === "one-of-one"
                            ? Math.min(1, p.remainingUnits)
                            : p.remainingUnits,
                      }));
                    }}
                    suppressHydrationWarning
                    className="w-full h-10 px-2.5 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[11px] uppercase focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  >
                    <option value="small-batch">SMALL-BATCH</option>
                    <option value="one-of-one">ONE-OF-ONE</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    TOTAL UNITS
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={garmentForm.totalUnits}
                    onChange={(e) =>
                      setGarmentForm((p) => ({
                        ...p,
                        totalUnits: Number(e.target.value) || 1,
                      }))
                    }
                    suppressHydrationWarning
                    className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] tabular-nums focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    REMAINING
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={garmentForm.totalUnits}
                    value={garmentForm.remainingUnits}
                    onChange={(e) =>
                      setGarmentForm((p) => ({
                        ...p,
                        remainingUnits: Number(e.target.value) || 0,
                      }))
                    }
                    suppressHydrationWarning
                    className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] tabular-nums focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    GSM WEIGHT
                  </label>
                  <input
                    type="text"
                    value={garmentForm.gsmWeight}
                    onChange={(e) =>
                      setGarmentForm((p) => ({
                        ...p,
                        gsmWeight: e.target.value,
                      }))
                    }
                    suppressHydrationWarning
                    className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                    MYSTERY VEIL
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setGarmentForm((p) => ({ ...p, isMystery: !p.isMystery }))
                    }
                    suppressHydrationWarning
                    className={`w-full h-10 px-3 rounded-[2px] border font-mono text-[11px] font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-2 cursor-pointer ${
                      garmentForm.isMystery
                        ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                        : "bg-[#F8F8F9] text-[#000000] border-[#E5E5E7]"
                    }`}
                  >
                    {garmentForm.isMystery ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>VEILED PIECE</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>REVEALED PIECE</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                  FABRIC COMPOSITION
                </label>
                <input
                  type="text"
                  value={garmentForm.fabric}
                  onChange={(e) =>
                    setGarmentForm((p) => ({ ...p, fabric: e.target.value }))
                  }
                  suppressHydrationWarning
                  className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                  IMAGE URL
                </label>
                <input
                  type="text"
                  value={garmentForm.imageUrl}
                  onChange={(e) =>
                    setGarmentForm((p) => ({ ...p, imageUrl: e.target.value }))
                  }
                  suppressHydrationWarning
                  className="w-full h-10 px-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] font-mono text-[12px] focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] mb-1">
                  STUDIO DESCRIPTION
                </label>
                <textarea
                  rows={3}
                  value={garmentForm.description}
                  onChange={(e) =>
                    setGarmentForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  suppressHydrationWarning
                  className="w-full p-3 bg-[#F8F8F9] border border-[#E5E5E7] rounded-[2px] text-[12px] leading-relaxed focus:outline-none focus:border-[#000000] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="pt-4 border-t border-[#E5E5E7] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  suppressHydrationWarning
                  className="h-10 px-4 border border-[#E5E5E7] hover:border-[#000000] rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={busyAction === "save_garment"}
                  suppressHydrationWarning
                  className="h-10 px-5 bg-[#000000] text-[#FFFFFF] hover:bg-[#1E1E1E] rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50"
                >
                  {busyAction === "save_garment"
                    ? "SAVING..."
                    : drawerMode === "edit"
                      ? "SAVE CHANGES"
                      : "CREATE GARMENT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* EXECUTIVE COMMAND PALETTE (CMD/CTRL + K)                             */}
      {/* ==================================================================== */}
      <AdminCommandPalette
        open={cmdPaletteOpen}
        onClose={() => setCmdPaletteOpen(false)}
        siteWideComingSoon={draft.siteAccess.siteWideComingSoon}
        previewCode={activePreviewAccess.previewCode || "KNITX-PREVIEW"}
        onNavigate={(section, subTab) => navigateToSection(section, subTab)}
        onToggleSiteGate={handleToggleSiteGateFromBar}
        onActivatePhase={handleActivateLaunchPhase}
        onCopyPreviewUrl={() => void handleCopyPreviewUrl()}
        onOpenStore={(withPreview) => {
          const targetUrl = withPreview
            ? `/?preview=${encodeURIComponent((activePreviewAccess.previewCode || "KNITX-PREVIEW").trim())}`
            : "/";
          window.open(targetUrl, "_blank", "noopener,noreferrer");
        }}
      />

      {/* ==================================================================== */}
      {/* EXECUTIVE TOAST NOTIFICATION                                         */}
      {/* ==================================================================== */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2.5 text-xs font-medium ${
            toast.tone === "error"
              ? "bg-[#DC2626] text-[#FFFFFF] border-[#DC2626]"
              : "bg-[#111114] text-[#FFFFFF] border-[#111114]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
