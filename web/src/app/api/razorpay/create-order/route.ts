import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  pickNewestStorefrontConfig,
  resolveGarmentOrderMode,
  type StorefrontConfig,
  type StorefrontConfigCandidate,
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

const STUDIO_READ_TIMEOUT_MS = 1800;

async function readDiskActiveConfig(): Promise<StorefrontConfig | null> {
  try {
    const raw = await fs.readFile(
      path.join(process.cwd(), ".knitx-storefront-config.json"),
      "utf8"
    );
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
    }
  } catch {
    // Disk store optional
  }
  return null;
}

async function readStudioActiveConfig(): Promise<StorefrontConfig | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const readClient = (hasSanityWriteToken ? writeClient : client).withConfig({
      perspective: "published",
      useCdn: false,
      maxRetries: 0,
    });
    const fetchPromise = readClient
      .fetch<{ customizerConfig?: string } | null>(
        `*[_type == "siteSettings" && !(_id in path("drafts.**"))] | order(_id == "siteSettings" desc, _updatedAt desc)[0]{ customizerConfig }`,
        {},
        { cache: "no-store", signal: controller.signal }
      )
      .catch(() => null);
    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(null);
      }, STUDIO_READ_TIMEOUT_MS);
    });
    const doc = await Promise.race([fetchPromise, timeoutPromise]);
    if (doc?.customizerConfig) {
      const parsed: unknown = JSON.parse(doc.customizerConfig);
      return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
    }
  } catch {
    // Fall back gracefully
  } finally {
    if (timer) clearTimeout(timer);
  }
  return null;
}

async function resolveActiveConfig(): Promise<StorefrontConfig> {
  const [studioConfig, diskConfig] = await Promise.all([
    readStudioActiveConfig(),
    readDiskActiveConfig(),
  ]);
  const memConfig = globalForCheckout.__knitxMemoryConfig ?? null;
  const studioCand: StorefrontConfigCandidate<StorefrontConfig> | null =
    studioConfig ? { config: studioConfig, source: "studio" } : null;
  const diskCand: StorefrontConfigCandidate<StorefrontConfig> | null =
    diskConfig ? { config: diskConfig, source: "disk" } : null;
  const memCand: StorefrontConfigCandidate<StorefrontConfig> | null =
    memConfig ? { config: memConfig, source: "memory" } : null;

  return pickNewestStorefrontConfig(studioCand, diskCand, memCand, {
    config: DEFAULT_STOREFRONT_CONFIG,
    source: "default",
  }).config;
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

    const coreGarments = config.coreStore.garments ?? [];
    const hasPreorderItem = items.some((item) => {
      const pid = item?.product?._id || "";
      const match = coreGarments.find(
        (g) => pid === g._id || pid.startsWith(`${g._id}-`)
      );
      if (match) {
        return resolveGarmentOrderMode(match, config.coreStore) === "preorder";
      }
      return (
        (pid.startsWith("core-") ||
          (item?.product?.serialCode || "").includes("KX-CORE")) &&
        config.coreStore.orderMode === "preorder"
      );
    });
    const fulfillmentType: "preorder" | "in_stock" =
      hasPreorderItem || config.coreStore.orderMode === "preorder"
        ? "preorder"
        : "in_stock";
    const preorderShipDate =
      fulfillmentType === "preorder" && config.coreStore.preorderShipDate
        ? config.coreStore.preorderShipDate
        : undefined;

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
            fulfillmentType,
            ...(preorderShipDate ? { preorderShipDate } : {}),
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
          fulfillmentType,
          ...(preorderShipDate ? { preorderShipDate } : {}),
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
      fulfillmentType,
      ...(preorderShipDate ? { preorderShipDate } : {}),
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
