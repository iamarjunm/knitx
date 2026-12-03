import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import {
  pickWeightedOfferReward,
  type LeadRecord,
  type OfferRewardTier,
} from "@/lib/storefront-config";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

interface ClaimedOfferEntry {
  email: string;
  code: string;
  reward: OfferRewardTier;
  createdAt: string;
}

const globalForOffers = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
  __knitxMemoryLeads?: LeadRecord[];
  __knitxOfferClaims?: Map<string, ClaimedOfferEntry>;
  __knitxIssuedPromoCodes?: Map<string, { code: string; reward: OfferRewardTier }>;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function resolveActiveConfig(): Promise<StorefrontConfig> {
  if (globalForOffers.__knitxMemoryConfig) {
    return globalForOffers.__knitxMemoryConfig;
  }
  try {
    const readClient = hasSanityWriteToken ? writeClient : client;
    const doc = await readClient.fetch<{ customizerConfig?: string } | null>(
      `*[_type == "siteSettings"][0]{ customizerConfig }`,
      {},
      { cache: "no-store" }
    );
    if (doc?.customizerConfig) {
      const parsed: unknown = JSON.parse(doc.customizerConfig);
      return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
    }
  } catch {
    // Fall back to defaults
  }
  return DEFAULT_STOREFRONT_CONFIG;
}

function getClaimStore(): Map<string, ClaimedOfferEntry> {
  if (!globalForOffers.__knitxOfferClaims) {
    globalForOffers.__knitxOfferClaims = new Map();
  }
  return globalForOffers.__knitxOfferClaims;
}

function getIssuedCodeStore(): Map<
  string,
  { code: string; reward: OfferRewardTier }
> {
  if (!globalForOffers.__knitxIssuedPromoCodes) {
    globalForOffers.__knitxIssuedPromoCodes = new Map();
  }
  return globalForOffers.__knitxIssuedPromoCodes;
}

function getMemoryLeads(): LeadRecord[] {
  if (!globalForOffers.__knitxMemoryLeads) {
    globalForOffers.__knitxMemoryLeads = [];
  }
  return globalForOffers.__knitxMemoryLeads;
}

export async function POST(request: Request) {
  try {
    const config = await resolveActiveConfig();
    const { engagement } = config;

    if (!engagement.gameEnabled) {
      return NextResponse.json(
        { ok: false, error: "Offer mini-game is currently disabled." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      email?: unknown;
      name?: unknown;
      source?: unknown;
      pageKey?: unknown;
    };

    const rawEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (engagement.requireEmailToPlay || rawEmail.length > 0) {
      if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid email address to play." },
          { status: 400 }
        );
      }
    }

    const claims = getClaimStore();
    if (engagement.onePlayPerEmail && rawEmail && claims.has(rawEmail)) {
      const existing = claims.get(rawEmail)!;
      return NextResponse.json({
        ok: true,
        alreadyClaimed: true,
        code: existing.code,
        reward: {
          id: existing.reward.id,
          label: existing.reward.label,
          discountType: existing.reward.discountType,
          discountValue: existing.reward.discountValue,
        },
      });
    }

    const selected = pickWeightedOfferReward(engagement.rewards);
    if (!selected) {
      return NextResponse.json(
        { ok: false, error: "No active rewards configured." },
        { status: 400 }
      );
    }

    const prefix = (selected.codePrefix || "KXPERK").trim().toUpperCase();
    const code = `${prefix}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const createdAt = new Date().toISOString();

    getIssuedCodeStore().set(code, { code, reward: selected });

    if (rawEmail) {
      claims.set(rawEmail, {
        email: rawEmail,
        code,
        reward: selected,
        createdAt,
      });

      const source =
        typeof body.source === "string" && body.source.trim()
          ? body.source.trim().slice(0, 64)
          : "offer_game";
      const pageKey =
        typeof body.pageKey === "string" && body.pageKey.trim()
          ? body.pageKey.trim().slice(0, 32)
          : undefined;
      const name =
        typeof body.name === "string" && body.name.trim()
          ? body.name.trim().slice(0, 80)
          : undefined;

      const memoryLeads = getMemoryLeads();
      const hasLead = memoryLeads.some(
        (l) => l.email === rawEmail && l.source === source
      );
      if (!hasLead) {
        const lead: LeadRecord = {
          _id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          email: rawEmail,
          name,
          source,
          pageKey,
          rewardCode: code,
          createdAt,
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
              rewardCode: code,
              createdAt,
            });
          } catch {
            // Keep in-memory lead capture intact
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      alreadyClaimed: false,
      code,
      reward: {
        id: selected.id,
        label: selected.label,
        discountType: selected.discountType,
        discountValue: selected.discountValue,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to claim offer right now." },
      { status: 500 }
    );
  }
}
