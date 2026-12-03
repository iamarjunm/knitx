import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import {
  calculateBundleDiscount,
  calculatePromoDiscount,
  matchOfferCode,
  type BundleLineItem,
  type OfferRewardTier,
} from "@/lib/storefront-config";
import type { CartItem } from "@/lib/types";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const globalForOffers = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
  __knitxIssuedPromoCodes?: Map<string, { code: string; reward: OfferRewardTier }>;
};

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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      code?: unknown;
      items?: CartItem[];
      subtotalInr?: unknown;
    };

    const config = await resolveActiveConfig();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const lineItems: BundleLineItem[] = rawItems.map((item) => ({
      title: item?.product?.title,
      priceInr: Number(item?.product?.priceInr) || 0,
      quantity: Number(item?.quantity) || 0,
    }));

    const computedItemsSubtotal = lineItems.reduce(
      (sum, item) => sum + Math.max(0, item.priceInr) * Math.max(0, item.quantity),
      0
    );
    const subtotalInr =
      computedItemsSubtotal > 0
        ? computedItemsSubtotal
        : typeof body.subtotalInr === "number" && Number.isFinite(body.subtotalInr)
          ? Math.max(0, Math.round(body.subtotalInr))
          : 0;

    const bundleDiscountInr = calculateBundleDiscount(
      lineItems,
      config.coreStore.bundleDiscountInr
    );

    const rawCode = typeof body.code === "string" ? body.code.trim() : "";
    if (!rawCode) {
      return NextResponse.json(
        {
          ok: false,
          valid: false,
          error: "Please enter a promo or reward code.",
          bundleDiscountInr,
        },
        { status: 400 }
      );
    }

    const normalized = rawCode.toUpperCase();
    const issuedRecord =
      globalForOffers.__knitxIssuedPromoCodes?.get(normalized) ?? null;

    const matched = matchOfferCode(rawCode, config.engagement, issuedRecord);
    if (!matched) {
      return NextResponse.json(
        {
          ok: false,
          valid: false,
          error: "Invalid or expired promo code.",
          bundleDiscountInr,
        },
        { status: 400 }
      );
    }

    const remainingAfterBundle = Math.max(0, subtotalInr - bundleDiscountInr);
    const promoDiscountInr = calculatePromoDiscount(
      remainingAfterBundle,
      matched.discountType,
      matched.discountValue
    );
    const totalDiscountInr = bundleDiscountInr + promoDiscountInr;
    const finalTotalInr = Math.max(0, subtotalInr - totalDiscountInr);

    return NextResponse.json({
      ok: true,
      valid: true,
      code: matched.code,
      label: matched.label,
      discountType: matched.discountType,
      discountValue: matched.discountValue,
      promoDiscountInr,
      bundleDiscountInr,
      totalDiscountInr,
      finalTotalInr,
    });
  } catch {
    return NextResponse.json(
      { ok: false, valid: false, error: "Unable to validate promo code." },
      { status: 500 }
    );
  }
}
