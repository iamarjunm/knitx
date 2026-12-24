import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  sortLeadsDeterministic,
  type LeadRecord,
} from "@/lib/storefront-config";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const DISK_LEADS_PATH = path.join(process.cwd(), ".knitx-leads.json");
const MAX_LEADS_ON_DISK = 2000;

const globalForLeads = globalThis as typeof globalThis & {
  __knitxMemoryLeads?: LeadRecord[];
};

function getMemoryLeads(): LeadRecord[] {
  if (!globalForLeads.__knitxMemoryLeads) {
    globalForLeads.__knitxMemoryLeads = [];
  }
  return globalForLeads.__knitxMemoryLeads;
}

async function readDiskLeads(): Promise<LeadRecord[]> {
  try {
    const raw = await fs.readFile(DISK_LEADS_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is LeadRecord =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as LeadRecord).email === "string"
      );
    }
  } catch {
    // Disk backup may not exist yet or may be unavailable on serverless
  }
  return [];
}

async function writeDiskLeads(leads: LeadRecord[]): Promise<void> {
  const tempPath = `${DISK_LEADS_PATH}.tmp-${process.pid}-${Date.now()}`;
  try {
    await fs.writeFile(
      tempPath,
      JSON.stringify(leads.slice(0, MAX_LEADS_ON_DISK), null, 2),
      "utf8"
    );
    await fs.rename(tempPath, DISK_LEADS_PATH);
  } catch {
    try {
      await fs.unlink(tempPath);
    } catch {
      // Ignore cleanup errors on read-only serverless FS
    }
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isAuthorizedAdmin(request: Request): boolean {
  const provided = (request.headers.get("x-knitx-admin-code") ?? "")
    .trim()
    .toUpperCase();
  const expected = (process.env.ADMIN_PASSCODE || "KNITX-ADMIN")
    .trim()
    .toUpperCase();
  return provided.length > 0 && provided === expected;
}

function mergeAndSortLeads(...lists: LeadRecord[][]): LeadRecord[] {
  const seen = new Set<string>();
  const combined: LeadRecord[] = [];

  for (const list of lists) {
    for (const doc of list) {
      if (!doc?.email) continue;
      const key = `${doc.email.trim().toLowerCase()}::${doc.source || "site_gate"}`;
      if (seen.has(key)) continue;
      seen.add(key);
      combined.push({
        ...doc,
        email: doc.email.trim().toLowerCase(),
        source: doc.source || "site_gate",
        createdAt: doc.createdAt || new Date().toISOString(),
      });
    }
  }

  return sortLeadsDeterministic(combined);
}

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401 }
    );
  }

  const [diskLeads] = await Promise.all([readDiskLeads()]);
  const memoryLeads = getMemoryLeads();

  if (!hasSanityWriteToken) {
    const merged = mergeAndSortLeads(memoryLeads, diskLeads);
    return NextResponse.json({
      ok: true,
      leads: merged,
      source: diskLeads.length > 0 ? ("disk" as const) : ("memory" as const),
    });
  }

  try {
    const readClient = hasSanityWriteToken ? writeClient : client;
    const docs = await readClient.fetch<LeadRecord[]>(
      `*[_type == "leadCapture"] | order(createdAt desc) [0...500]{ _id, email, name, source, pageKey, rewardCode, createdAt }`,
      {},
      { cache: "no-store" }
    );
    const merged = mergeAndSortLeads(
      Array.isArray(docs) ? docs : [],
      memoryLeads,
      diskLeads
    );
    return NextResponse.json({
      ok: true,
      leads: merged,
      source:
        Array.isArray(docs) && docs.length > 0
          ? ("studio" as const)
          : diskLeads.length > 0
            ? ("disk" as const)
            : ("memory" as const),
    });
  } catch {
    // Fall back to merged disk + memory leads if leadCapture query fails
  }

  return NextResponse.json({
    ok: true,
    leads: mergeAndSortLeads(memoryLeads, diskLeads),
    source: diskLeads.length > 0 ? ("disk" as const) : ("memory" as const),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      name?: unknown;
      source?: unknown;
      pageKey?: unknown;
      rewardCode?: unknown;
    };

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const source =
      typeof body.source === "string" && body.source.trim()
        ? body.source.trim().slice(0, 64)
        : "site_gate";
    const pageKey =
      typeof body.pageKey === "string" && body.pageKey.trim()
        ? body.pageKey.trim().slice(0, 32)
        : undefined;
    const name =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim().slice(0, 80)
        : undefined;
    const rewardCode =
      typeof body.rewardCode === "string" && body.rewardCode.trim()
        ? body.rewardCode.trim().toUpperCase().slice(0, 32)
        : undefined;

    const memoryLeads = getMemoryLeads();
    const diskLeads = await readDiskLeads();
    const existingLocal = [...memoryLeads, ...diskLeads].find(
      (lead) =>
        lead.email.trim().toLowerCase() === email &&
        (lead.source || "site_gate") === source
    );
    if (existingLocal) {
      return NextResponse.json({
        ok: true,
        lead: existingLocal,
        alreadyRegistered: true,
        persistedToStudio: false,
      });
    }

    if (hasSanityWriteToken) {
      try {
        const existingDoc = await writeClient.fetch<LeadRecord | null>(
          `*[_type == "leadCapture" && email == $email && source == $source][0]{ _id, email, name, source, pageKey, rewardCode, createdAt }`,
          { email, source },
          { cache: "no-store" }
        );
        if (existingDoc) {
          return NextResponse.json({
            ok: true,
            lead: existingDoc,
            alreadyRegistered: true,
            persistedToStudio: true,
          });
        }
      } catch {
        // Ignore if Sanity query fails
      }
    }

    const lead: LeadRecord = {
      _id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email,
      name,
      source,
      pageKey,
      rewardCode,
      createdAt: new Date().toISOString(),
    };

    memoryLeads.unshift(lead);
    const mergedDisk = mergeAndSortLeads(memoryLeads, diskLeads);
    globalForLeads.__knitxMemoryLeads = mergedDisk;
    await writeDiskLeads(mergedDisk);

    let persistedToStudio = false;
    if (hasSanityWriteToken) {
      try {
        const created = await writeClient.create({
          _type: "leadCapture",
          email: lead.email,
          ...(lead.name ? { name: lead.name } : {}),
          source: lead.source,
          ...(lead.pageKey ? { pageKey: lead.pageKey } : {}),
          ...(lead.rewardCode ? { rewardCode: lead.rewardCode } : {}),
          createdAt: lead.createdAt,
        });
        persistedToStudio = Boolean(created?._id);
      } catch {
        persistedToStudio = false;
      }
    }

    return NextResponse.json({
      ok: true,
      lead,
      alreadyRegistered: false,
      persistedToStudio,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to record notification request." },
      { status: 500 }
    );
  }
}
