import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  buildCommunityActionSuggestions,
  type CommunityCustomerSnapshot,
  type LeadRecord,
} from "@/lib/storefront-config";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

const DISK_ANALYTICS_PATH = path.join(process.cwd(), ".knitx-analytics.json");
const MAX_EVENTS_IN_STORE = 5000;
const SANITY_READ_TIMEOUT_MS = 1800;

type AnalyticsEventType = "page_view" | "page_duration" | "login";

interface AnalyticsEventRecord {
  id: string;
  type: AnalyticsEventType;
  visitorId: string;
  path: string;
  durationSec: number;
  userId?: string;
  userEmail?: string;
  userName?: string;
  referrer?: string;
  timestamp: string;
}

const globalForAnalytics = globalThis as typeof globalThis & {
  __knitxAnalytics?: AnalyticsEventRecord[];
  __knitxMemoryLeads?: LeadRecord[];
};

function getMemoryEvents(): AnalyticsEventRecord[] {
  if (!Array.isArray(globalForAnalytics.__knitxAnalytics)) {
    globalForAnalytics.__knitxAnalytics = [];
  }
  return globalForAnalytics.__knitxAnalytics;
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

function sanitizePath(rawPath: unknown): string | null {
  if (typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim().split(/[?#]/)[0]?.slice(0, 240) || "";
  if (!trimmed.startsWith("/")) return null;
  if (
    trimmed === "/admin" ||
    trimmed.startsWith("/admin/") ||
    trimmed === "/studio" ||
    trimmed.startsWith("/studio/")
  ) {
    return null;
  }
  return trimmed;
}

function sanitizeShortText(value: unknown, maxLen = 160): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim().slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : undefined;
}

async function readDiskEvents(): Promise<AnalyticsEventRecord[]> {
  try {
    const raw = await fs.readFile(DISK_ANALYTICS_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is AnalyticsEventRecord =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as AnalyticsEventRecord).id === "string" &&
          typeof (item as AnalyticsEventRecord).visitorId === "string" &&
          typeof (item as AnalyticsEventRecord).path === "string"
      );
    }
  } catch {
    // Analytics file may not exist yet or filesystem is read-only
  }
  return [];
}

async function writeDiskEvents(events: AnalyticsEventRecord[]): Promise<boolean> {
  const tempPath = `${DISK_ANALYTICS_PATH}.tmp-${process.pid}-${Date.now()}`;
  try {
    const trimmed = events.slice(-MAX_EVENTS_IN_STORE);
    await fs.writeFile(tempPath, JSON.stringify(trimmed), "utf8");
    await fs.rename(tempPath, DISK_ANALYTICS_PATH);
    return true;
  } catch {
    try {
      await fs.unlink(tempPath);
    } catch {
      // Ignore cleanup error on read-only FS
    }
    return false;
  }
}

interface RawSanityAnalyticsDoc {
  _id: string;
  eventType?: string;
  visitorId?: string;
  path?: string;
  durationSec?: number;
  userId?: string;
  userEmail?: string;
  userName?: string;
  referrer?: string;
  timestamp?: string;
  _createdAt?: string;
}

async function readSanityEvents(): Promise<AnalyticsEventRecord[]> {
  if (!hasSanityWriteToken) return [];
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const readClient = writeClient.withConfig({
      useCdn: false,
      maxRetries: 0,
    });
    const fetchPromise = readClient
      .fetch<RawSanityAnalyticsDoc[]>(
        `*[_type == "analyticsEvent"] | order(coalesce(timestamp, _createdAt) desc)[0...1000] {
          _id,
          eventType,
          visitorId,
          path,
          durationSec,
          userId,
          userEmail,
          userName,
          referrer,
          timestamp,
          _createdAt
        }`,
        {},
        { cache: "no-store", signal: controller.signal }
      )
      .catch(() => [] as RawSanityAnalyticsDoc[]);

    const timeoutPromise = new Promise<RawSanityAnalyticsDoc[]>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve([]);
      }, SANITY_READ_TIMEOUT_MS);
    });

    const docs = await Promise.race([fetchPromise, timeoutPromise]);
    const mapped: AnalyticsEventRecord[] = [];
    for (const d of docs) {
      if (
        (d.eventType === "page_view" ||
          d.eventType === "page_duration" ||
          d.eventType === "login") &&
        typeof d.visitorId === "string" &&
        typeof d.path === "string"
      ) {
        mapped.push({
          id: d._id,
          type: d.eventType,
          visitorId: d.visitorId,
          path: d.path,
          durationSec:
            typeof d.durationSec === "number" && Number.isFinite(d.durationSec)
              ? Math.min(7200, Math.max(0, Math.round(d.durationSec)))
              : 0,
          userId: d.userId,
          userEmail: d.userEmail,
          userName: d.userName,
          referrer: d.referrer,
          timestamp: d.timestamp || d._createdAt || new Date().toISOString(),
        });
      }
    }
    return mapped;
  } catch {
    return [];
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function POST(request: Request) {
  try {
    const rawText = await request.text();
    if (!rawText.trim()) {
      return NextResponse.json(
        { ok: false, error: "Empty analytics payload." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;
    const rawType = body.type;
    if (
      rawType !== "page_view" &&
      rawType !== "page_duration" &&
      rawType !== "login"
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid analytics event type." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const visitorId = sanitizeShortText(body.visitorId, 120);
    const cleanPath = sanitizePath(body.path);
    if (!visitorId) {
      return NextResponse.json(
        { ok: false, error: "visitorId is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!cleanPath) {
      return NextResponse.json(
        { ok: true, ignored: true },
        { headers: NO_STORE_HEADERS }
      );
    }

    const durationSec =
      typeof body.durationSec === "number" && Number.isFinite(body.durationSec)
        ? Math.min(7200, Math.max(0, Math.round(body.durationSec)))
        : 0;

    const userId = sanitizeShortText(body.userId, 120);
    const rawEmail = sanitizeShortText(body.userEmail, 180);
    const userEmail = rawEmail ? rawEmail.toLowerCase() : undefined;
    const userName = sanitizeShortText(body.userName, 120);
    const referrer = sanitizeShortText(body.referrer, 320);

    const eventId = `evt_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    const event: AnalyticsEventRecord = {
      id: eventId,
      type: rawType,
      visitorId,
      path: cleanPath,
      durationSec,
      ...(userId ? { userId } : {}),
      ...(userEmail ? { userEmail } : {}),
      ...(userName ? { userName } : {}),
      ...(referrer ? { referrer } : {}),
      timestamp: new Date().toISOString(),
    };

    const memEvents = getMemoryEvents();
    memEvents.push(event);
    if (memEvents.length > MAX_EVENTS_IN_STORE) {
      memEvents.splice(0, memEvents.length - MAX_EVENTS_IN_STORE);
    }

    // Merge disk events so rapid writes across requests aren't lost
    const diskEvents = await readDiskEvents();
    const byId = new Map<string, AnalyticsEventRecord>();
    for (const item of diskEvents) byId.set(item.id, item);
    for (const item of memEvents) byId.set(item.id, item);
    const combined = Array.from(byId.values()).slice(-MAX_EVENTS_IN_STORE);
    globalForAnalytics.__knitxAnalytics = combined;

    await writeDiskEvents(combined);

    if (hasSanityWriteToken && (event.type !== "page_duration" || event.durationSec >= 1)) {
      void writeClient
        .create({
          _id: event.id,
          _type: "analyticsEvent",
          eventType: event.type,
          visitorId: event.visitorId,
          path: event.path,
          durationSec: event.durationSec,
          ...(event.userId ? { userId: event.userId } : {}),
          ...(event.userEmail ? { userEmail: event.userEmail } : {}),
          ...(event.userName ? { userName: event.userName } : {}),
          ...(event.referrer ? { referrer: event.referrer } : {}),
          timestamp: event.timestamp,
        })
        .catch(() => undefined);
    }

    return NextResponse.json(
      { ok: true, id: event.id },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid analytics payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

interface CrossRefData {
  ordersByEmail: Map<
    string,
    {
      orderCount: number;
      totalSpentInr: number;
      coreOrderCount: number;
      dropOrderCount: number;
    }
  >;
  waitlistByEmail: Map<string, { status: string; name?: string }>;
  priveLeadsByEmail: Map<string, { name?: string; createdAt?: string }>;
}

async function readCrossRefData(): Promise<CrossRefData> {
  const ordersByEmail: CrossRefData["ordersByEmail"] = new Map();
  const waitlistByEmail: CrossRefData["waitlistByEmail"] = new Map();
  const priveLeadsByEmail: CrossRefData["priveLeadsByEmail"] = new Map();

  // Include in-memory leads from /api/leads so local testing without Sanity write token still surfaces applications
  if (Array.isArray(globalForAnalytics.__knitxMemoryLeads)) {
    for (const lead of globalForAnalytics.__knitxMemoryLeads) {
      if (
        lead?.email &&
        (lead.source === "prive_application" || lead.pageKey === "prive")
      ) {
        priveLeadsByEmail.set(lead.email.trim().toLowerCase(), {
          name: lead.name,
          createdAt: lead.createdAt,
        });
      }
    }
  }

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const readClient = (hasSanityWriteToken ? writeClient : client).withConfig({
      useCdn: false,
      maxRetries: 0,
    });
    const fetchPromise = readClient
      .fetch<{
        orders?: Array<{
          customerEmail?: string;
          totalAmountInr?: number;
          items?: Array<{ productId?: string; serialCode?: string }>;
        }>;
        waitlist?: Array<{ email?: string; status?: string; name?: string }>;
        leads?: Array<{ email?: string; name?: string; createdAt?: string }>;
      }>(
        `{
          "orders": *[_type == "order"] | order(_createdAt desc)[0...500]{
            customerEmail,
            totalAmountInr,
            items[]{ productId, serialCode }
          },
          "waitlist": *[_type == "waitlistEntry"][0...500]{
            email,
            status,
            name
          },
          "leads": *[_type == "leadCapture" && (source == "prive_application" || pageKey == "prive")][0...500]{
            email,
            name,
            createdAt
          }
        }`,
        {},
        { cache: "no-store", signal: controller.signal }
      )
      .catch(() => null);

    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(null);
      }, SANITY_READ_TIMEOUT_MS);
    });

    const res = await Promise.race([fetchPromise, timeoutPromise]);
    if (res) {
      if (Array.isArray(res.orders)) {
        for (const o of res.orders) {
          const email = o.customerEmail?.trim().toLowerCase();
          if (!email) continue;
          const prev = ordersByEmail.get(email) ?? {
            orderCount: 0,
            totalSpentInr: 0,
            coreOrderCount: 0,
            dropOrderCount: 0,
          };
          prev.orderCount += 1;
          prev.totalSpentInr +=
            typeof o.totalAmountInr === "number" &&
            Number.isFinite(o.totalAmountInr)
              ? Math.max(0, o.totalAmountInr)
              : 0;
          const items = Array.isArray(o.items) ? o.items : [];
          let hasCore = false;
          let hasDrop = false;
          for (const item of items) {
            const idLower = (item.productId || "").toLowerCase();
            const codeLower = (item.serialCode || "").toLowerCase();
            if (idLower.startsWith("core-") || codeLower.includes("kx-core")) {
              hasCore = true;
            } else if (idLower || codeLower) {
              hasDrop = true;
            }
          }
          if (hasCore) prev.coreOrderCount += 1;
          if (hasDrop || (!hasCore && items.length > 0)) prev.dropOrderCount += 1;
          ordersByEmail.set(email, prev);
        }
      }
      if (Array.isArray(res.waitlist)) {
        for (const w of res.waitlist) {
          const email = w.email?.trim().toLowerCase();
          if (email) {
            waitlistByEmail.set(email, {
              status: w.status || "queued",
              name: w.name,
            });
          }
        }
      }
      if (Array.isArray(res.leads)) {
        for (const l of res.leads) {
          const email = l.email?.trim().toLowerCase();
          if (email && !priveLeadsByEmail.has(email)) {
            priveLeadsByEmail.set(email, {
              name: l.name,
              createdAt: l.createdAt,
            });
          }
        }
      }
    }
  } catch {
    // Non-blocking Sanity cross-reference
  } finally {
    if (timer) clearTimeout(timer);
  }

  return { ordersByEmail, waitlistByEmail, priveLeadsByEmail };
}

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const [diskEvents, sanityEvents, crossRef] = await Promise.all([
    readDiskEvents(),
    readSanityEvents(),
    readCrossRefData(),
  ]);
  const memEvents = getMemoryEvents();

  const mergedMap = new Map<string, AnalyticsEventRecord>();
  for (const ev of sanityEvents) mergedMap.set(ev.id, ev);
  for (const ev of diskEvents) mergedMap.set(ev.id, ev);
  for (const ev of memEvents) mergedMap.set(ev.id, ev);

  const events = Array.from(mergedMap.values()).sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );

  const source: "sanity" | "disk" | "memory" | "empty" =
    sanityEvents.length > 0
      ? "sanity"
      : diskEvents.length > 0
        ? "disk"
        : memEvents.length > 0
          ? "memory"
          : "empty";

  const uniqueVisitorsSet = new Set<string>();
  const signedInCustomerKeys = new Set<string>();
  let totalViews = 0;
  let totalLogins = 0;
  let totalDurationSecAll = 0;

  interface PageAgg {
    path: string;
    views: number;
    visitors: Set<string>;
    totalDurationSec: number;
  }
  const pageMap = new Map<string, PageAgg>();

  // Map visitorId -> latest identity so earlier anonymous views bind to user once signed in
  const visitorIdentity = new Map<
    string,
    { userId?: string; userEmail?: string; userName?: string }
  >();
  for (const ev of events) {
    if (ev.userEmail || ev.userId || ev.userName) {
      const prev = visitorIdentity.get(ev.visitorId) ?? {};
      visitorIdentity.set(ev.visitorId, {
        userId: ev.userId || prev.userId,
        userEmail: ev.userEmail || prev.userEmail,
        userName: ev.userName || prev.userName,
      });
    }
  }

  interface CustomerAgg {
    key: string;
    visitorId: string;
    userId?: string;
    userEmail?: string;
    userName?: string;
    loginCount: number;
    lastLoginAt?: string;
    totalViews: number;
    totalDurationSec: number;
    lastActiveAt: string;
    pageBreakdown: Record<string, { views: number; durationSec: number }>;
  }
  const customerMap = new Map<string, CustomerAgg>();

  for (const ev of events) {
    uniqueVisitorsSet.add(ev.visitorId);

    const knownId = visitorIdentity.get(ev.visitorId);
    const resolvedEmail = ev.userEmail || knownId?.userEmail;
    const resolvedUserId = ev.userId || knownId?.userId;
    const resolvedName = ev.userName || knownId?.userName;
    const customerKey = resolvedEmail || resolvedUserId || ev.visitorId;

    if (resolvedEmail || resolvedUserId) {
      signedInCustomerKeys.add(customerKey);
    }

    let cust = customerMap.get(customerKey);
    if (!cust) {
      cust = {
        key: customerKey,
        visitorId: ev.visitorId,
        ...(resolvedUserId ? { userId: resolvedUserId } : {}),
        ...(resolvedEmail ? { userEmail: resolvedEmail } : {}),
        ...(resolvedName ? { userName: resolvedName } : {}),
        loginCount: 0,
        totalViews: 0,
        totalDurationSec: 0,
        lastActiveAt: ev.timestamp,
        pageBreakdown: {},
      };
      customerMap.set(customerKey, cust);
    } else {
      if (resolvedUserId) cust.userId = resolvedUserId;
      if (resolvedEmail) cust.userEmail = resolvedEmail;
      if (resolvedName) cust.userName = resolvedName;
      if (ev.timestamp > cust.lastActiveAt) {
        cust.lastActiveAt = ev.timestamp;
      }
    }

    if (!cust.pageBreakdown[ev.path]) {
      cust.pageBreakdown[ev.path] = { views: 0, durationSec: 0 };
    }

    let page = pageMap.get(ev.path);
    if (!page) {
      page = {
        path: ev.path,
        views: 0,
        visitors: new Set<string>(),
        totalDurationSec: 0,
      };
      pageMap.set(ev.path, page);
    }
    page.visitors.add(ev.visitorId);

    if (ev.type === "page_view") {
      totalViews += 1;
      page.views += 1;
      cust.totalViews += 1;
      cust.pageBreakdown[ev.path].views += 1;
    } else if (ev.type === "page_duration") {
      totalDurationSecAll += ev.durationSec;
      page.totalDurationSec += ev.durationSec;
      cust.totalDurationSec += ev.durationSec;
      cust.pageBreakdown[ev.path].durationSec += ev.durationSec;
    } else if (ev.type === "login") {
      totalLogins += 1;
      cust.loginCount += 1;
      if (!cust.lastLoginAt || ev.timestamp > cust.lastLoginAt) {
        cust.lastLoginAt = ev.timestamp;
      }
    }
  }

  const pages = Array.from(pageMap.values())
    .map((p) => ({
      path: p.path,
      views: p.views,
      uniqueVisitors: p.visitors.size,
      totalDurationSec: p.totalDurationSec,
      avgDurationSec:
        p.views > 0 ? Math.round(p.totalDurationSec / p.views) : 0,
    }))
    .sort(
      (a, b) =>
        b.views - a.views || b.totalDurationSec - a.totalDurationSec
    );

  const customers: CommunityCustomerSnapshot[] = Array.from(
    customerMap.values()
  ).map((cust) => {
    const emailKey = (cust.userEmail || "").trim().toLowerCase();
    const orderStats = emailKey
      ? crossRef.ordersByEmail.get(emailKey)
      : undefined;
    const waitlistMatch = emailKey
      ? crossRef.waitlistByEmail.get(emailKey)
      : undefined;
    const priveLeadMatch = emailKey
      ? crossRef.priveLeadsByEmail.get(emailKey)
      : undefined;

    let priveStatus: CommunityCustomerSnapshot["priveStatus"] = "none";
    if (
      waitlistMatch &&
      (waitlistMatch.status === "invited" || waitlistMatch.status === "entered")
    ) {
      priveStatus = "member";
    } else if (priveLeadMatch || waitlistMatch) {
      priveStatus = "applied";
    }

    return {
      key: cust.key,
      visitorId: cust.visitorId,
      ...(cust.userEmail ? { email: cust.userEmail } : {}),
      ...(cust.userName || priveLeadMatch?.name || waitlistMatch?.name
        ? { name: cust.userName || priveLeadMatch?.name || waitlistMatch?.name }
        : {}),
      loginCount: cust.loginCount,
      ...(cust.lastLoginAt ? { lastLoginAt: cust.lastLoginAt } : {}),
      totalViews: cust.totalViews,
      totalDurationSec: cust.totalDurationSec,
      lastActiveAt: cust.lastActiveAt,
      orderCount: orderStats?.orderCount ?? 0,
      totalSpentInr: orderStats?.totalSpentInr ?? 0,
      coreOrderCount: orderStats?.coreOrderCount ?? 0,
      dropOrderCount: orderStats?.dropOrderCount ?? 0,
      priveStatus,
      pageBreakdown: cust.pageBreakdown,
    };
  });

  // Also include Privé community applicants from leadCapture who have not signed in under that email yet
  for (const [leadEmail, leadInfo] of crossRef.priveLeadsByEmail.entries()) {
    if (customers.some((c) => c.email === leadEmail)) continue;
    const orderStats = crossRef.ordersByEmail.get(leadEmail);
    const waitlistMatch = crossRef.waitlistByEmail.get(leadEmail);
    const priveStatus: CommunityCustomerSnapshot["priveStatus"] =
      waitlistMatch &&
      (waitlistMatch.status === "invited" || waitlistMatch.status === "entered")
        ? "member"
        : "applied";
    customers.push({
      key: leadEmail,
      visitorId: `lead_${leadEmail}`,
      email: leadEmail,
      ...(leadInfo.name ? { name: leadInfo.name } : {}),
      loginCount: 0,
      totalViews: 0,
      totalDurationSec: 0,
      lastActiveAt: leadInfo.createdAt || new Date().toISOString(),
      orderCount: orderStats?.orderCount ?? 0,
      totalSpentInr: orderStats?.totalSpentInr ?? 0,
      coreOrderCount: orderStats?.coreOrderCount ?? 0,
      dropOrderCount: orderStats?.dropOrderCount ?? 0,
      priveStatus,
      pageBreakdown: {},
    });
  }

  customers.sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt));
  const suggestions = buildCommunityActionSuggestions(customers);

  const uniqueVisitors = uniqueVisitorsSet.size;
  const avgTimeOnSiteSec =
    uniqueVisitors > 0 ? Math.round(totalDurationSecAll / uniqueVisitors) : 0;

  return NextResponse.json(
    {
      ok: true,
      totals: {
        totalViews,
        uniqueVisitors,
        signedInCustomers: signedInCustomerKeys.size,
        totalLogins,
        avgTimeOnSiteSec,
      },
      pages,
      customers,
      suggestions,
      source,
    },
    { headers: NO_STORE_HEADERS }
  );
}
