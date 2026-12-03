import { NextResponse } from "next/server";
import {
  sortLeadsDeterministic,
  type LeadRecord,
} from "@/lib/storefront-config";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const globalForLeads = globalThis as typeof globalThis & {
  __knitxMemoryLeads?: LeadRecord[];
};

function getMemoryLeads(): LeadRecord[] {
  if (!globalForLeads.__knitxMemoryLeads) {
    globalForLeads.__knitxMemoryLeads = [];
  }
  return globalForLeads.__knitxMemoryLeads;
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

function mergeAndSortLeads(
  studioDocs: LeadRecord[],
  memLeads: LeadRecord[]
): LeadRecord[] {
  const seen = new Set<string>();
  const combined: LeadRecord[] = [];

  for (const doc of [...studioDocs, ...memLeads]) {
    if (!doc?.email) continue;
    const key = `${doc.email.toLowerCase()}::${doc.source || "site_gate"}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(doc);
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

  const memoryLeads = getMemoryLeads();

  if (!hasSanityWriteToken) {
    return NextResponse.json({
      ok: true,
      leads: sortLeadsDeterministic(memoryLeads),
      source: "memory" as const,
    });
  }

  try {
    const readClient = hasSanityWriteToken ? writeClient : client;
    const docs = await readClient.fetch<LeadRecord[]>(
      `*[_type == "leadCapture"] | order(createdAt desc) [0...500]{ _id, email, name, source, pageKey, rewardCode, createdAt }`,
      {},
      { cache: "no-store" }
    );
    if (Array.isArray(docs) && docs.length > 0) {
      return NextResponse.json({
        ok: true,
        leads: mergeAndSortLeads(docs, memoryLeads),
        source: "studio" as const,
      });
    }
  } catch {
    // Fall back to in-memory leads if leadCapture schema is not yet deployed
  }

  return NextResponse.json({
    ok: true,
    leads: sortLeadsDeterministic(memoryLeads),
    source: "memory" as const,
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
    const existingMem = memoryLeads.find(
      (lead) => lead.email === email && lead.source === source
    );
    if (existingMem) {
      return NextResponse.json({
        ok: true,
        lead: existingMem,
        alreadyRegistered: true,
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

    if (hasSanityWriteToken) {
      try {
        await writeClient.create({
          _type: "leadCapture",
          email: lead.email,
          ...(lead.name ? { name: lead.name } : {}),
          source: lead.source,
          ...(lead.pageKey ? { pageKey: lead.pageKey } : {}),
          ...(lead.rewardCode ? { rewardCode: lead.rewardCode } : {}),
          createdAt: lead.createdAt,
        });
      } catch {
        // Keep in-memory registration intact if Sanity rejects undeployed type
      }
    }

    return NextResponse.json({
      ok: true,
      lead,
      alreadyRegistered: false,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to record notification request." },
      { status: 500 }
    );
  }
}
