import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import {
  generateDemoOrderId,
  generateOrderNumber,
  getRazorpayClient,
  inrToPaise,
  isRazorpayConfigured,
  razorpayKeyId,
} from "@/lib/razorpay";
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

interface CreateOrderBody {
  items?: CartItem[];
  customerEmail?: string;
  customerName?: string;
  promoCode?: string;
}

const globalForCheckout = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
  __knitxIssuedPromoCodes?: Map<string, { code: string; reward: OfferRewardTier }>;
};

async function resolveActiveConfig(): Promise<StorefrontConfig> {
  if (globalForCheckout.__knitxMemoryConfig) {
    return globalForCheckout.__knitxMemoryConfig;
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
    const body = (await request.json()) as CreateOrderBody;
    const items = Array.isArray(body.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty. Add at least one piece." },
        { status: 400 }
      );
    }

    let subtotalInr = 0;
    const lineItems: BundleLineItem[] = [];
    for (const item of items) {
      const unitPrice = Number(item?.product?.priceInr);
      const qty = Number(item?.quantity);
      if (
        !Number.isFinite(unitPrice) ||
        unitPrice <= 0 ||
        !Number.isFinite(qty) ||
        qty <= 0
      ) {
        return NextResponse.json(
          { error: "Invalid cart item pricing or quantity." },
          { status: 400 }
        );
      }
      subtotalInr += unitPrice * qty;
      lineItems.push({
        title: item?.product?.title,
        priceInr: unitPrice,
        quantity: qty,
      });
    }

    const config = await resolveActiveConfig();
    const bundleDiscountInr = calculateBundleDiscount(
      lineItems,
      config.coreStore.bundleDiscountInr
    );

    let promoDiscountInr = 0;
    let appliedPromoCode: string | undefined;
    const rawPromo =
      typeof body.promoCode === "string" ? body.promoCode.trim() : "";

    if (rawPromo) {
      const normalized = rawPromo.toUpperCase();
      const issuedRecord =
        globalForCheckout.__knitxIssuedPromoCodes?.get(normalized) ?? null;
      const matched = matchOfferCode(
        rawPromo,
        config.engagement,
        issuedRecord
      );
      if (!matched) {
        return NextResponse.json(
          { error: "Invalid or expired promo code." },
          { status: 400 }
        );
      }
      appliedPromoCode = matched.code;
      promoDiscountInr = calculatePromoDiscount(
        Math.max(0, subtotalInr - bundleDiscountInr),
        matched.discountType,
        matched.discountValue
      );
    }

    const discountInr = bundleDiscountInr + promoDiscountInr;
    const totalInr = Math.max(1, subtotalInr - discountInr);
    const amountPaise = inrToPaise(totalInr);
    const receipt = generateOrderNumber();

    if (isRazorpayConfigured) {
      const razorpay = getRazorpayClient();
      if (razorpay) {
        const order = await razorpay.orders.create({
          amount: amountPaise,
          currency: "INR",
          receipt,
          notes: {
            customerEmail: body.customerEmail || "",
            customerName: body.customerName || "",
            itemCount: String(items.length),
            ...(appliedPromoCode ? { promoCode: appliedPromoCode } : {}),
            ...(discountInr > 0 ? { discountInr: String(discountInr) } : {}),
          },
        });

        return NextResponse.json({
          demoMode: false,
          orderId: order.id,
          amountPaise,
          amountInr: totalInr,
          subtotalInr,
          bundleDiscountInr,
          promoDiscountInr,
          discountInr,
          ...(appliedPromoCode ? { promoCode: appliedPromoCode } : {}),
          currency: "INR",
          keyId: razorpayKeyId,
          receipt,
        });
      }
    }

    return NextResponse.json({
      demoMode: true,
      orderId: generateDemoOrderId(),
      amountPaise,
      amountInr: totalInr,
      subtotalInr,
      bundleDiscountInr,
      promoDiscountInr,
      discountInr,
      ...(appliedPromoCode ? { promoCode: appliedPromoCode } : {}),
      currency: "INR",
      receipt,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize Razorpay order." },
      { status: 500 }
    );
  }
}
