import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { CORE_COLLECTION_GARMENTS } from "@/lib/core-catalog";
import { isFirebaseConfigured } from "@/lib/firebase";
import { isRazorpayConfigured } from "@/lib/razorpay";
import {
  FALLBACK_DROP,
  FALLBACK_PRODUCTS,
  FALLBACK_VOTE_CANDIDATES,
} from "@/lib/fallback-data";
import type {
  CreatorSubmissionItem,
  DropCampaign,
  Product,
  ProductTier,
  VoteCandidate,
} from "@/lib/types";
import { dataset, projectId } from "@/sanity/env";
import { client } from "@/sanity/lib/client";
import { getCoreGarments } from "@/sanity/lib/fetchers";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

interface AdminWaitlistEntry {
  _id: string;
  name: string;
  email: string;
  position: number;
  status: "queued" | "invited" | "entered";
  accessCode: string;
  joinedAt: string;
}

type AdminOrderStatus =
  | "confirmed"
  | "pattern_cut"
  | "stitching"
  | "quality_check"
  | "dispatched";

interface AdminOrderItem {
  productId?: string;
  title: string;
  serialCode?: string;
  tier?: ProductTier;
  size: string;
  quantity: number;
  priceInr: number;
}

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  totalAmountInr: number;
  status: AdminOrderStatus;
  paymentId: string;
  shippingAddress: string;
  items: AdminOrderItem[];
  createdAt: string;
}

interface RawOrderDoc {
  _id: string;
  orderNumber?: string;
  customerName?: string;
  customerEmail?: string;
  totalAmountInr?: number;
  status?: string;
  paymentId?: string;
  shippingAddress?: string;
  items?: AdminOrderItem[];
  createdAt?: string;
}

interface AnalyticsEventSnapshot {
  type?: string;
  visitorId?: string;
  durationSec?: number;
  userEmail?: string;
  userId?: string;
}

const globalForOverviewAnalytics = globalThis as typeof globalThis & {
  __knitxAnalytics?: AnalyticsEventSnapshot[];
};

async function readAnalyticsSnapshotSummary() {
  let events: AnalyticsEventSnapshot[] = Array.isArray(
    globalForOverviewAnalytics.__knitxAnalytics
  )
    ? globalForOverviewAnalytics.__knitxAnalytics
    : [];

  if (events.length === 0) {
    try {
      const raw = await fs.readFile(
        path.join(process.cwd(), ".knitx-analytics.json"),
        "utf8"
      );
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        events = parsed as AnalyticsEventSnapshot[];
      }
    } catch {
      // Optional disk analytics file may not exist yet
    }
  }

  const visitors = new Set<string>();
  const signedIn = new Set<string>();
  let totalViews = 0;
  let totalLogins = 0;
  let totalDurationSec = 0;

  for (const ev of events) {
    if (ev.visitorId) visitors.add(ev.visitorId);
    if (ev.userEmail || ev.userId) {
      signedIn.add((ev.userEmail || ev.userId || "").toLowerCase());
    }
    if (ev.type === "page_view") totalViews += 1;
    else if (ev.type === "login") totalLogins += 1;
    else if (ev.type === "page_duration" && typeof ev.durationSec === "number") {
      totalDurationSec += Math.max(0, ev.durationSec);
    }
  }

  return {
    totalViews,
    uniqueVisitors: visitors.size,
    signedInCustomers: signedIn.size,
    totalLogins,
    avgTimeOnSiteSec:
      visitors.size > 0 ? Math.round(totalDurationSec / visitors.size) : 0,
  };
}

function isAuthorizedAdmin(request: Request): boolean {
  const provided = (request.headers.get("x-knitx-admin-code") ?? "")
    .trim()
    .toUpperCase();
  const expected = (process.env.ADMIN_PASSCODE || "KNITX-ADMIN")
    .trim()
    .toUpperCase();
  return provided.length > 0 && provided === expected;
}

function normalizeOrderStatus(rawStatus?: string): AdminOrderStatus {
  switch (rawStatus) {
    case "confirmed":
    case "sample_confirmed":
    case "paid":
    case "demo_paid":
      return "confirmed";
    case "pattern_cut":
    case "cutting_fabric":
      return "pattern_cut";
    case "stitching":
    case "embroidery_craft":
      return "stitching";
    case "quality_check":
    case "quality_numbered":
      return "quality_check";
    case "dispatched":
      return "dispatched";
    default:
      return "confirmed";
  }
}

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401 }
    );
  }

  const readClient = hasSanityWriteToken ? writeClient : client;

  interface SanityDocCounts {
    drops: number;
    products: number;
    coreGarments: number;
    waitlist: number;
    candidates: number;
    submissions: number;
    orders: number;
    leads: number;
    siteSettingsCount: number;
  }

  const [
    dropsResult,
    productsResult,
    waitlistResult,
    candidatesResult,
    submissionsResult,
    ordersResult,
    coreGarmentsResult,
    docCountsResult,
    analyticsSummary,
  ] = await Promise.allSettled([
    readClient.fetch<DropCampaign[]>(
      `*[_type == "drop"] | order(_createdAt desc) {
        _id,
        dropNumber,
        title,
        subtitle,
        phase,
        launchDate,
        manifesto,
        waitlistCount,
        totalSlots
      }`,
      {},
      { cache: "no-store" }
    ),
    readClient.fetch<Product[]>(
      `*[_type == "product"] | order(tier desc, serialCode asc) {
        _id,
        title,
        "slug": slug.current,
        serialCode,
        tier,
        priceInr,
        totalUnits,
        remainingUnits,
        isMystery,
        gsmWeight,
        fabric,
        craftsmanship,
        sizes,
        description,
        "imageUrl": coalesce(imageUrl, mainImage.asset->url),
        "silhouetteUrl": coalesce(silhouetteUrl, silhouetteImage.asset->url),
        creatorCredit,
        productionDays
      }`,
      {},
      { cache: "no-store" }
    ),
    readClient.fetch<AdminWaitlistEntry[]>(
      `*[_type == "waitlistEntry"] | order(position asc)[0...200] {
        _id,
        name,
        email,
        position,
        status,
        accessCode,
        "joinedAt": coalesce(joinedAt, _createdAt)
      }`,
      {},
      { cache: "no-store" }
    ),
    readClient.fetch<VoteCandidate[]>(
      `*[_type == "designVoteCandidate"] | order(votesCount desc) {
        _id,
        title,
        code,
        creatorName,
        creatorHandle,
        tierSuggestion,
        description,
        craftsmanship,
        "imageUrl": coalesce(imageUrl, conceptImage.asset->url),
        votesCount
      }`,
      {},
      { cache: "no-store" }
    ),
    readClient.fetch<CreatorSubmissionItem[]>(
      `*[_type == "creatorSubmission"] | order(_createdAt desc) {
        _id,
        title,
        creatorName,
        creatorHandle,
        category,
        craftsmanshipNotes,
        "imageUrl": coalesce(imageUrl, mockupImage.asset->url),
        "createdAt": coalesce(createdAt, _createdAt),
        status
      }`,
      {},
      { cache: "no-store" }
    ),
    readClient.fetch<RawOrderDoc[]>(
      `*[_type == "order"] | order(_createdAt desc)[0...100] {
        _id,
        orderNumber,
        customerName,
        customerEmail,
        totalAmountInr,
        "status": coalesce(status, productionStage, paymentStatus),
        "paymentId": coalesce(paymentId, razorpayPaymentId),
        shippingAddress,
        items,
        "createdAt": coalesce(createdAt, _createdAt)
      }`,
      {},
      { cache: "no-store" }
    ),
    getCoreGarments(),
    readClient.fetch<SanityDocCounts>(
      `{
        "drops": count(*[_type == "drop"]),
        "products": count(*[_type == "product"]),
        "coreGarments": count(*[_type == "coreGarment"]),
        "waitlist": count(*[_type == "waitlistEntry"]),
        "candidates": count(*[_type == "designVoteCandidate"]),
        "submissions": count(*[_type == "creatorSubmission"]),
        "orders": count(*[_type == "order"]),
        "leads": count(*[_type == "leadCapture"]),
        "siteSettingsCount": count(*[_type == "siteSettings"])
      }`,
      {},
      { cache: "no-store" }
    ),
    readAnalyticsSnapshotSummary(),
  ]);

  const rawDrops =
    dropsResult.status === "fulfilled" && Array.isArray(dropsResult.value)
      ? dropsResult.value
      : [];
  const rawProducts =
    productsResult.status === "fulfilled" && Array.isArray(productsResult.value)
      ? productsResult.value
      : [];
  const rawWaitlist =
    waitlistResult.status === "fulfilled" && Array.isArray(waitlistResult.value)
      ? waitlistResult.value
      : [];
  const rawCandidates =
    candidatesResult.status === "fulfilled" && Array.isArray(candidatesResult.value)
      ? candidatesResult.value
      : [];
  const rawSubmissions =
    submissionsResult.status === "fulfilled" && Array.isArray(submissionsResult.value)
      ? submissionsResult.value
      : [];
  const rawOrders =
    ordersResult.status === "fulfilled" && Array.isArray(ordersResult.value)
      ? ordersResult.value
      : [];

  const drops: DropCampaign[] =
    rawDrops.length > 0 ? rawDrops : [FALLBACK_DROP];

  const products: Product[] =
    rawProducts.length > 0
      ? rawProducts.map((p) => ({
          ...p,
          slug: p.slug || p._id,
          imageUrl: p.imageUrl || "/images/v12-core-hoodie-slate.jpg",
          craftsmanship: Array.isArray(p.craftsmanship) ? p.craftsmanship : [],
          sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ["S", "M", "L", "XL"],
          productionDays: typeof p.productionDays === "number" ? p.productionDays : 10,
        }))
      : FALLBACK_PRODUCTS;

  const waitlist: AdminWaitlistEntry[] = rawWaitlist.map((w, idx) => ({
    _id: w._id,
    name: w.name || "KNITX Member",
    email: w.email || "",
    position: typeof w.position === "number" ? w.position : idx + 1,
    status:
      w.status === "invited" || w.status === "entered" ? w.status : "queued",
    accessCode:
      w.accessCode || `KX-${String(w.position ?? idx + 1).padStart(3, "0")}`,
    joinedAt: w.joinedAt || new Date().toISOString(),
  }));

  const candidates: VoteCandidate[] =
    rawCandidates.length > 0
      ? rawCandidates.map((c) => ({
          ...c,
          imageUrl: c.imageUrl || "/images/look-1of1-knit.jpg",
          craftsmanship: Array.isArray(c.craftsmanship) ? c.craftsmanship : [],
          votesCount: typeof c.votesCount === "number" ? c.votesCount : 0,
        }))
      : FALLBACK_VOTE_CANDIDATES;

  const submissions: CreatorSubmissionItem[] = rawSubmissions.map((s) => ({
    ...s,
    imageUrl: s.imageUrl || "/images/v12-core-hoodie-slate.jpg",
    createdAt: s.createdAt || new Date().toISOString(),
    status:
      s.status === "approved_for_vote" || s.status === "selected"
        ? s.status
        : "pending",
  }));

  const orders: AdminOrder[] = rawOrders.map((o) => ({
    _id: o._id,
    orderNumber: o.orderNumber || `KX-ORD-${o._id.slice(-6).toUpperCase()}`,
    customerName: o.customerName || "KNITX Member",
    customerEmail: o.customerEmail || "",
    totalAmountInr: typeof o.totalAmountInr === "number" ? o.totalAmountInr : 0,
    status: normalizeOrderStatus(o.status),
    paymentId: o.paymentId || "",
    shippingAddress: o.shippingAddress || "India",
    items: Array.isArray(o.items) ? o.items : [],
    createdAt: o.createdAt || new Date().toISOString(),
  }));

  const coreGarments =
    coreGarmentsResult.status === "fulfilled" &&
    Array.isArray(coreGarmentsResult.value) &&
    coreGarmentsResult.value.length > 0
      ? coreGarmentsResult.value
      : CORE_COLLECTION_GARMENTS;

  const counts =
    docCountsResult.status === "fulfilled" && docCountsResult.value
      ? docCountsResult.value
      : {
          drops: rawDrops.length,
          products: rawProducts.length,
          coreGarments: 0,
          waitlist: rawWaitlist.length,
          candidates: rawCandidates.length,
          submissions: rawSubmissions.length,
          orders: rawOrders.length,
          leads: 0,
          siteSettingsCount: 0,
        };

  return NextResponse.json({
    ok: true,
    hasWriteAccess: hasSanityWriteToken,
    drops,
    products,
    coreGarments,
    waitlist,
    candidates,
    submissions,
    orders,
    leadsCount: counts.leads ?? 0,
    coreCount: coreGarments.length,
    analyticsSummary:
      analyticsSummary.status === "fulfilled"
        ? analyticsSummary.value
        : {
            totalViews: 0,
            uniqueVisitors: 0,
            signedInCustomers: 0,
            totalLogins: 0,
            avgTimeOnSiteSec: 0,
          },
    integrations: {
      sanity: {
        configured: Boolean(projectId && dataset),
        hasWriteToken: hasSanityWriteToken,
        projectId,
        dataset,
        docCounts: {
          drops: counts.drops ?? 0,
          products: counts.products ?? 0,
          coreGarments: counts.coreGarments ?? 0,
          waitlist: counts.waitlist ?? 0,
          candidates: counts.candidates ?? 0,
          submissions: counts.submissions ?? 0,
          orders: counts.orders ?? 0,
          leads: counts.leads ?? 0,
          hasSiteSettings: (counts.siteSettingsCount ?? 0) > 0,
        },
      },
      firebase: {
        configured: isFirebaseConfigured,
      },
      razorpay: {
        configured: isRazorpayConfigured,
      },
    },
  });
}
