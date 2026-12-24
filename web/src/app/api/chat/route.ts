import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  CORE_COLLECTION_GARMENTS,
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type CoreGarment,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { dataset, projectId } from "@/sanity/env";
import { client } from "@/sanity/lib/client";

export const dynamic = "force-dynamic";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface ChatLink {
  label: string;
  href: string;
  meta?: string;
}

interface ConciergeResponse {
  reply: string;
  links: ChatLink[];
  suggestedPrompts: string[];
}

const MAX_MESSAGE_CHARS = 500;
const SETTINGS_FILE_PATH = path.join(
  process.cwd(),
  ".knitx-storefront-config.json"
);

async function loadLiveConfig(): Promise<StorefrontConfig> {
  try {
    if (projectId && dataset) {
      const doc = await client
        .withConfig({ perspective: "published", useCdn: false, maxRetries: 0 })
        .fetch<{ customizerConfig?: string } | null>(
          `*[_type == "siteSettings" && !(_id in path("drafts.**"))] | order(_id == "siteSettings" desc, _updatedAt desc)[0]{ customizerConfig }`,
          {},
          { cache: "no-store" }
        );
      if (doc?.customizerConfig) {
        return mergeStorefrontConfigV2(
          JSON.parse(doc.customizerConfig),
          DEFAULT_STOREFRONT_CONFIG
        );
      }
    }
  } catch {
    // Fall through to disk backup
  }

  try {
    const raw = await fs.readFile(SETTINGS_FILE_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
  } catch {
    return DEFAULT_STOREFRONT_CONFIG;
  }
}

function getActiveCoreGarments(config: StorefrontConfig): CoreGarment[] {
  const custom = config.coreStore?.garments;
  if (Array.isArray(custom) && custom.length > 0) {
    return custom;
  }
  return CORE_COLLECTION_GARMENTS;
}

function parseBudgetInr(query: string): number | null {
  const match = query.match(/(?:under|below|max|budget|within|rs\.?|₹|inr)\s*(\d+(?:\.\d+)?)\s*(k)?/i);
  if (!match) return null;
  const num = Number.parseFloat(match[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  return match[2] ? num * 1000 : num;
}

function runDeterministicConcierge(
  message: string,
  config: StorefrontConfig
): ConciergeResponse {
  const q = message.toLowerCase();
  const garments = getActiveCoreGarments(config);
  const gsmRange = config.coreStore?.gsmRangeLabel?.trim() || "240–460 GSM";
  const supportEmail =
    config.chatbot?.supportEmail?.trim() || "concierge@knitx.in";
  const orderMode = config.coreStore?.orderMode || "in_stock";
  const shipDate = config.coreStore?.preorderShipDate?.trim();
  const priveStatus =
    config.subBrands?.prive?.glimpseMode === "handmade_glimpses"
      ? "Handmade Glimpses"
      : config.subBrands?.prive?.status === "live"
        ? "Live"
        : "Coming Soon";

  // 1. Sizing & Fit
  if (/(size|sizing|fit|chest|length|waist|height|weight|hoodie size|oversized|xl|medium|small|large)/.test(q)) {
    const heightMatch = q.match(/(\d)\s*['ft]\s*(\d{1,2})?/i);
    let recommendation = "";
    if (heightMatch) {
      const feet = Number.parseInt(heightMatch[1], 10);
      const inches = heightMatch[2] ? Number.parseInt(heightMatch[2], 10) : 0;
      const totalInches = feet * 12 + inches;
      if (totalInches <= 66) recommendation = " Based on your height, **S** gives a clean tailored boxy drape and **M** gives a relaxed streetwear fit.";
      else if (totalInches <= 70) recommendation = " Based on your height, **M** gives a clean boxy silhouette and **L** gives a roomier oversized fit.";
      else if (totalInches <= 73) recommendation = " Based on your height, **L** is the sweet spot; size up to **XL** for extra volume.";
      else recommendation = " Based on your height, **XL** will give the best length and shoulder drape.";
    }

    return {
      reply:
        `KNITX Core silhouettes use a relaxed boxy cut.${recommendation}\n\n` +
        `**Tops (Hoodies & Sweatshirts)**\n` +
        `• S: Chest 44" · Length 26.5" · Shoulder 21"\n` +
        `• M: Chest 46" · Length 27.5" · Shoulder 22"\n` +
        `• L: Chest 48" · Length 28.5" · Shoulder 23"\n` +
        `• XL: Chest 51" · Length 29.5" · Shoulder 24"\n\n` +
        `**Joggers**: S (28–30"), M (30–32"), L (32–34"), XL (34–36").`,
      links: [{ label: "Browse KNITX Core", href: "/core", meta: gsmRange }],
      suggestedPrompts: [
        "Show me heavyweight hoodies",
        "Fabric & GSM specs",
        "Pre-order & shipping",
      ],
    };
  }

  // 2. Fabric, GSM & Care
  if (/(gsm|fabric|material|cotton|terry|wash|care|shrink|weight|quality)/.test(q)) {
    return {
      reply:
        `KNITX Core is milled in custom Indian combed cotton ranging from **${gsmRange}**:\n` +
        `• Heavyweight hoodies & sweatshirts use diagonal loopback French terry with high-recovery 2×2 rib cuffs.\n` +
        `• Garments are enzyme-softened and pre-shrunk for structured upright drape.\n` +
        `• **Care**: Cold gentle wash inside-out, line dry in shade, avoid tumble drying to preserve dye depth and rib tension.`,
      links: [
        { label: "Visit the Atelier", href: "/atelier", meta: "Material Dossier" },
        { label: "Explore Core Wardrobe", href: "/core", meta: gsmRange },
      ],
      suggestedPrompts: ["Size & fit guide", "Explore Core essentials", "What is KNITX Privé?"],
    };
  }

  // 3. Privé / Drops / Archive / Vote / Submit
  if (/(prive|privé|drop|exclusive|1-of-1|one of one|archive|vote|ballot|submit|residency|waitlist|early access)/.test(q)) {
    return {
      reply:
        `**KNITX Privé** is our exclusive collector house for numbered handmade drops, 1-of-1 pieces, community ballots, and creator residencies.\n\n` +
        `• **Current status**: ${priveStatus}\n` +
        `• Apply or join the waitlist for priority entry when new editions unveil.\n` +
        `• Meanwhile, **KNITX Core** houses everyday heavyweight essentials.`,
      links: [
        { label: "Enter KNITX Privé", href: "/prive", meta: priveStatus },
        { label: "View Drops", href: "/drops", meta: config.activeDropNumber },
        { label: "Editions Archive", href: "/archive", meta: "Timeline" },
        { label: "Community Ballot", href: "/vote", meta: "Vote Next Drop" },
      ],
      suggestedPrompts: [
        "Explore Core essentials",
        "Pre-order & shipping",
        "Contact support",
      ],
    };
  }

  // 4. Pre-order, Shipping, Payment & Returns
  if (/(ship|shipping|deliver|delivery|pre-order|preorder|dispatch|pay|payment|razorpay|upi|cod|return|exchange|refund)/.test(q)) {
    const modeNote =
      orderMode === "preorder"
        ? `Core is currently open for **Pre-Order**${shipDate ? ` (estimated dispatch: ${new Date(shipDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })})` : ""}.`
        : `Core essentials are currently **In Stock** for studio dispatch.`;

    return {
      reply:
        `${modeNote}\n\n` +
        `• **Shipping**: Insured pan-India delivery direct from our Indian atelier.\n` +
        `• **Payments**: Secure Razorpay checkout supporting UPI, cards, netbanking, and wallets.\n` +
        `• **Returns & Exchanges**: Size exchanges or support requests can be raised anytime at ${supportEmail}.`,
      links: [
        { label: "Shop KNITX Core", href: "/core", meta: orderMode === "preorder" ? "Pre-Order" : "In Stock" },
        { label: "Account & Orders", href: "/profile", meta: "Track status" },
      ],
      suggestedPrompts: ["Size & fit guide", "Show me hoodies under ₹4000", "Contact support"],
    };
  }

  // 5. Orders / Account / Contact
  if (/(order|track|account|sign in|login|email|contact|help|support|human)/.test(q)) {
    return {
      reply:
        `You can sign in to view your Founding Pass, waitlist status, and confirmed orders inside your profile.\n\n` +
        `For direct help from the studio team, email **${supportEmail}** and include your order number if applicable.`,
      links: [
        { label: "Go to Profile & Orders", href: "/profile", meta: "Member Account" },
        { label: `Email ${supportEmail}`, href: `mailto:${supportEmail}`, meta: "Direct Support" },
      ],
      suggestedPrompts: ["Pre-order & shipping", "Explore Core essentials", "What is KNITX Privé?"],
    };
  }

  // 6. Product / Color / Budget search
  const budget = parseBudgetInr(q);
  const categoryKeywords = [
    "hoodie",
    "sweatshirt",
    "jogger",
    "tee",
    "zip",
    "crewneck",
    "cap",
    "sock",
  ];
  const matchedCategory = categoryKeywords.find((kw) => q.includes(kw));
  const colorTerms = [
    "obsidian",
    "black",
    "chalk",
    "white",
    "bone",
    "slate",
    "grey",
    "gray",
    "sand",
    "beige",
    "espresso",
    "brown",
    "sage",
    "green",
    "navy",
    "blue",
    "crimson",
    "rust",
    "red",
  ];
  const matchedColor = colorTerms.find((c) => q.includes(c));

  if (
    matchedCategory ||
    matchedColor ||
    budget !== null ||
    /(core|shop|browse|product|catalog|essential|collection|price|cost|buy)/.test(q)
  ) {
    let matches = garments.filter((g) => g.inStock);
    if (matchedCategory) {
      const catFiltered = matches.filter(
        (g) =>
          g.category.toLowerCase().includes(matchedCategory) ||
          g.title.toLowerCase().includes(matchedCategory)
      );
      if (catFiltered.length > 0) matches = catFiltered;
    }
    if (matchedColor) {
      const colorFiltered = matches.filter((g) =>
        g.swatches.some((sw) => sw.name.toLowerCase().includes(matchedColor))
      );
      if (colorFiltered.length > 0) matches = colorFiltered;
    }
    if (budget !== null) {
      const budgetFiltered = matches.filter((g) => g.priceInr <= budget);
      if (budgetFiltered.length > 0) matches = budgetFiltered;
    }

    const top = matches.slice(0, 3);
    if (top.length > 0) {
      const summary = top
        .map(
          (g) => `• **${g.title}** — ₹${g.priceInr.toLocaleString("en-IN")} (${g.gsmWeight})`
        )
        .join("\n");
      const filterDesc = [
        matchedCategory ? matchedCategory : null,
        matchedColor ? matchedColor : null,
        budget !== null ? `under ₹${Math.round(budget).toLocaleString("en-IN")}` : null,
      ]
        .filter(Boolean)
        .join(" · ");

      return {
        reply:
          `Here are ${filterDesc ? `matching **${filterDesc}** picks` : "featured KNITX Core essentials"}:\n\n${summary}`,
        links: top.map((g) => ({
          label: g.title,
          href: `/core/${g._id}`,
          meta: `₹${g.priceInr.toLocaleString("en-IN")} · ${g.gsmWeight}`,
        })),
        suggestedPrompts: [
          "Size & fit guide",
          "Fabric & GSM specs",
          "What is KNITX Privé?",
        ],
      };
    }
  }

  // 7. Greeting / Default Fallback
  return {
    reply:
      `I'm **${config.chatbot?.assistantName || "KNITX Concierge"}**. I can help you with:\n` +
      `• **Sizing & Fit** (measurements + recommendations)\n` +
      `• **KNITX Core** hoodies, sweatshirts, joggers, colors & budgets\n` +
      `• **Fabric & GSM** specs (${gsmRange}) and wash care\n` +
      `• **KNITX Privé** drops (${priveStatus}), waitlist & pre-orders`,
    links: [
      { label: "Explore KNITX Core", href: "/core", meta: gsmRange },
      { label: "Discover KNITX Privé", href: "/prive", meta: priveStatus },
      { label: "Atelier & Craft", href: "/atelier", meta: "India Studio" },
    ],
    suggestedPrompts: config.chatbot?.quickPrompts?.slice(0, 4) || [
      "Size & fit guide",
      "Explore Core essentials",
      "What is KNITX Privé?",
      "Pre-order & shipping",
    ],
  };
}

async function tryGeminiReply(
  message: string,
  history: ChatTurn[],
  config: StorefrontConfig
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const garments = getActiveCoreGarments(config).slice(0, 12);
  const catalogContext = garments
    .map(
      (g) =>
        `${g.title} (${g.category}, ${g.gsmWeight}, ₹${g.priceInr}, swatches: ${g.swatches.map((s) => s.name).join(", ")})`
    )
    .join("; ");
  const dropContext = FALLBACK_PRODUCTS.slice(0, 6)
    .map((p) => `${p.title} (${p.tier}, ₹${p.priceInr})`)
    .join("; ");

  const systemPrompt = [
    `You are ${config.chatbot?.assistantName || "KNITX Concierge"}, the refined, helpful, concise shopping assistant for KNITX (Indian streetwear house with two sub-brands: KNITX Core everyday heavyweight essentials and KNITX Privé exclusive drops/archive/community).`,
    `Keep replies under 90 words, warm, clear, no hype fluff, and strictly grounded in the live data below.`,
    `Core GSM range: ${config.coreStore?.gsmRangeLabel || "240–460 GSM"}. Order mode: ${config.coreStore?.orderMode || "in_stock"}.`,
    `Privé status: ${config.subBrands?.prive?.glimpseMode || config.subBrands?.prive?.status || "coming_soon_undated"}.`,
    `Support email: ${config.chatbot?.supportEmail || "concierge@knitx.in"}.`,
    `Core catalog: ${catalogContext}.`,
    `Privé sample archive: ${dropContext}.`,
    `Sizing: Tops S 44" chest / 26.5" len, M 46" / 27.5", L 48" / 28.5", XL 51" / 29.5". Joggers S 28-30", M 30-32", L 32-34", XL 34-36".`,
  ].join("\n");

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content.slice(0, 400) }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 260,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      message?: unknown;
      history?: unknown;
    };

    const rawMessage =
      typeof body.message === "string" ? body.message.trim() : "";
    if (!rawMessage) {
      return NextResponse.json(
        { ok: false, error: "Please enter a message." },
        { status: 400 }
      );
    }

    const message = rawMessage.slice(0, MAX_MESSAGE_CHARS);
    const history: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is ChatTurn =>
              Boolean(item) &&
              typeof item === "object" &&
              ((item as ChatTurn).role === "user" ||
                (item as ChatTurn).role === "assistant") &&
              typeof (item as ChatTurn).content === "string"
          )
          .slice(-6)
      : [];

    const config = await loadLiveConfig();
    const fallback = runDeterministicConcierge(message, config);
    const geminiText = await tryGeminiReply(message, history, config);

    return NextResponse.json({
      ok: true,
      reply: geminiText || fallback.reply,
      mode: geminiText ? "gemini" : "concierge",
      links: fallback.links,
      suggestedPrompts: fallback.suggestedPrompts,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Concierge is temporarily unavailable." },
      { status: 500 }
    );
  }
}
