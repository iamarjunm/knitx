import type { Product } from "./types";
import {
  DEFAULT_CAMPAIGN_STUDIO_CONFIG,
  DEFAULT_CORE_PALETTE,
  DEFAULT_CORE_STORE_CONFIG,
  DEFAULT_ENGAGEMENT_CONFIG,
  DEFAULT_SITE_ACCESS,
  DEFAULT_THEME_CONFIG,
  type CampaignStudioConfig,
  type CoreGarment,
  type CoreStoreConfig,
  type CoreSwatch,
  type EngagementConfig,
  type SiteAccessConfig,
  type StorefrontConfigV2Extension,
  type ThemeConfig,
} from "./storefront-config";

export * from "./storefront-config";

export type CoreAccessMode = "community" | "open" | "locked";
export type StoreDropPhase = "waitlist" | "live" | "core_early" | "sold_out";

export interface StorefrontConfig extends StorefrontConfigV2Extension {
  brandName: string;
  accentColor: string;
  announcementEnabled: boolean;
  announcementText: string;
  heroEyebrow: string;
  heroTitleOverride: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  dropPhase: StoreDropPhase;
  activeDropNumber: string;
  activeDropTitle: string;
  dropLaunchDate: string;
  coreEnabled: boolean;
  coreTitle: string;
  coreSubtitle: string;
  coreLaunchOffsetDays: number;
  coreLaunchDateOverride: string;
  coreAccessMode: CoreAccessMode;
  masterAccessCode: string;
  coreAccessCode: string;
  gridColumns: 3 | 4;
  showVoteSection: boolean;
  showSubmitSection: boolean;
  showAtelierSection: boolean;
  footerTagline: string;
  theme: ThemeConfig;
  siteAccess: SiteAccessConfig;
  coreStore: CoreStoreConfig;
  engagement: EngagementConfig;
  campaignStudio: CampaignStudioConfig;
}

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  brandName: "KNITX",
  accentColor: "#E11D2E",
  announcementEnabled: false,
  announcementText:
    "KNITX CORE LIVE · 400–460 GSM HOODIES, SWEATSHIRTS & JOGGERS · 8 MINERAL COLORS",
  heroEyebrow: "EDITION 01 · LIMITED DROPS & HEAVYWEIGHT CORE",
  heroTitleOverride: "",
  heroSubtitle:
    "Heavyweight Indian hoodies, sweatshirts, and joggers alongside strictly limited editions.",
  heroCtaPrimary: "SHOP CORE",
  heroCtaSecondary: "DROPS COMING SOON",
  dropPhase: "waitlist",
  activeDropNumber: "DROP 001",
  activeDropTitle: "MONSOON CONCRETE",
  dropLaunchDate: "",
  coreEnabled: true,
  coreTitle: "KNITX CORE",
  coreSubtitle:
    "Heavyweight 400–460 GSM hoodies, sweatshirts, and joggers in 8 mineral colorways with subtle signature KNITX branding.",
  coreLaunchOffsetDays: 0,
  coreLaunchDateOverride: "",
  coreAccessMode: "open",
  masterAccessCode: "KNITX-001",
  coreAccessCode: "KNITX-CORE",
  gridColumns: 4,
  showVoteSection: true,
  showSubmitSection: true,
  showAtelierSection: true,
  footerTagline:
    "CRAFTED IN INDIA · HEAVYWEIGHT ESSENTIALS & LIMITED EDITIONS · CUT TO ORDER",
  configVersion: 2,
  theme: DEFAULT_THEME_CONFIG,
  siteAccess: DEFAULT_SITE_ACCESS,
  coreStore: DEFAULT_CORE_STORE_CONFIG,
  engagement: DEFAULT_ENGAGEMENT_CONFIG,
  campaignStudio: DEFAULT_CAMPAIGN_STUDIO_CONFIG,
};

const SWATCH_IMAGES: Record<string, string> = {
  "washed-obsidian": "/images/v13-core-hoodie-obsidian.jpg",
  "chalk-bone": "/images/v12-core-colorways-stack.jpg",
  "mineral-slate": "/images/v12-core-hoodie-slate.jpg",
  "warm-sand": "/images/v13-core-sweatshirt-sand.jpg",
  "deep-espresso": "/images/v13-core-jogger-set.jpg",
  "sage-stone": "/images/v12-core-campaign-duo.jpg",
  "midnight-navy": "/images/v13-core-navy-rust-duo.jpg",
  "crimson-rust": "/images/v13-core-8color-macro.jpg",
};

function buildStarterSwatches(
  primaryImage: string,
  defaultSwatchId: string
): CoreSwatch[] {
  return DEFAULT_CORE_PALETTE.map((color) => ({
    id: color.id,
    name: color.name,
    hex: color.hex,
    ...(color.borderHex ? { borderHex: color.borderHex } : {}),
    imageUrl:
      color.id === defaultSwatchId
        ? primaryImage
        : (SWATCH_IMAGES[color.id] ?? primaryImage),
  }));
}

export const CORE_COLLECTION_GARMENTS: CoreGarment[] = [
  {
    _id: "core-kx-01",
    serialCode: "KX-CORE-01",
    title: "CORE 460GSM BOXY HOODIE",
    category: "Hoodie",
    priceInr: 3400,
    gsmWeight: "460 GSM",
    fabric: "100% Combed Ring-Spun Heavy Diagonal French Terry",
    fit: "Structured Boxy Cropped Fit · Drop Shoulder",
    description:
      "Architectural everyday hoodie milled to 460 GSM with a self-supporting double-lined hood, zero drawstrings, and dense 2x2 ribbed cuffs.",
    craftsmanship: [
      "460 GSM brushed diagonal loopback cotton",
      "Double-layer structured hood with zero drawstrings",
      "Garment-dyed mineral pigment wash with tonal KNITX chest mark",
      "Pre-shrunk enzyme finish with signature woven KNITX neck & hem labels",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "washed-obsidian",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v13-core-hoodie-obsidian.jpg",
      "washed-obsidian"
    ),
  },
  {
    _id: "core-kx-02",
    serialCode: "KX-CORE-02",
    title: "CORE 440GSM STUDIO SWEATSHIRT",
    category: "Sweatshirt",
    priceInr: 3100,
    gsmWeight: "440 GSM",
    fabric: "100% Heavy Combed Cotton French Terry",
    fit: "Wide Chest · Gently Tapered Rib Waistband",
    description:
      "Clean, sculptural sweatshirt with reverse-side flatlock shoulder reinforcement and a thick ribbed neckline across all 8 mineral colorways.",
    craftsmanship: [
      "440 GSM pre-shrunk heavyweight French terry",
      "Subtle tonal flatlock shoulder seam articulation",
      "Dense 7cm waist & cuff ribbing",
      "Soft mineral enzyme wash with tonal KNITX embroidery",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "warm-sand",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v13-core-sweatshirt-sand.jpg",
      "warm-sand"
    ),
  },
  {
    _id: "core-kx-03",
    serialCode: "KX-CORE-03",
    title: "CORE 400GSM HEAVYWEIGHT JOGGER",
    category: "Jogger",
    priceInr: 3250,
    gsmWeight: "400 GSM",
    fabric: "Heavyweight Structured Cotton Fleece",
    fit: "Relaxed Tapered Drape · Concealed Drawcord",
    description:
      "Structured heavyweight fleece jogger with an internal concealed drawcord, deep side-seam pockets, and clean tonal KNITX hem branding.",
    craftsmanship: [
      "400 GSM high-recovery cotton fleece",
      "Tailored front pintuck seam for structured drape",
      "Concealed interior cotton-twill drawcord",
      "Deep cotton-poplin pocket bags",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "deep-espresso",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v13-core-jogger-set.jpg",
      "deep-espresso"
    ),
  },
  {
    _id: "core-kx-04",
    serialCode: "KX-CORE-04",
    title: "CORE 460GSM TWO-WAY ZIP HOODIE",
    category: "Hoodie",
    priceInr: 3900,
    gsmWeight: "460 GSM",
    fabric: "Heavyweight Loopback Terry with Brushed Metal Hardware",
    fit: "Cropped Boxy Outer-Layer Proportion",
    description:
      "Substantial outer-layer zip silhouette cut from 460 GSM unbrushed loopback cotton with custom KNITX-engraved two-way metal hardware.",
    craftsmanship: [
      "460 GSM heavy loopback cotton body",
      "Custom KNITX-engraved two-way brushed gunmetal zipper",
      "Bar-tacked angled welt pockets & structured hood",
      "Garment-washed tonal finish with subtle embroidered KNITX insignia",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 6,
    defaultSwatchId: "midnight-navy",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v13-core-navy-rust-duo.jpg",
      "midnight-navy"
    ),
  },
  {
    _id: "core-kx-05",
    serialCode: "KX-CORE-05",
    title: "CORE 440GSM ARCHITECTURAL CREW SWEATSHIRT",
    category: "Sweatshirt",
    priceInr: 3200,
    gsmWeight: "440 GSM",
    fabric: "100% Heavy Combed Indian Cotton Terry",
    fit: "Oversized Box Silhouette · Dropped Shoulder",
    description:
      "Elevated daily sweatshirt built on our signature boxy block with double-needle collar binding and mineral garment dye.",
    craftsmanship: [
      "440 GSM dense combed cotton loopback",
      "High-recovery 2x2 ribbed cuffs and hem",
      "Tonal mineral garment dye across 8 signature tones",
      "Pre-shrunk studio finish",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "chalk-bone",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v12-core-colorways-stack.jpg",
      "chalk-bone"
    ),
  },
  {
    _id: "core-kx-06",
    serialCode: "KX-CORE-06",
    title: "CORE 400GSM WIDE-DRAPE JOGGER",
    category: "Jogger",
    priceInr: 3350,
    gsmWeight: "400 GSM",
    fabric: "Heavyweight Combed Cotton Fleece",
    fit: "Full-Length Wide Drape · Open & Cuffed Styling",
    description:
      "Wide-drape fleece jogger engineered to pair seamlessly with Core 460 GSM hoodies and 440 GSM sweatshirts in monochrome sets.",
    craftsmanship: [
      "400 GSM combed heavyweight fleece",
      "Double-stitched elastic waistband with internal cord",
      "Reinforced gusset panel for clean everyday movement",
      "Subtle woven KNITX archival tab",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "mineral-slate",
    inStock: true,
    swatches: buildStarterSwatches(
      "/images/v12-core-hoodie-slate.jpg",
      "mineral-slate"
    ),
  },
];

export function computeCoreLaunchDate(
  dropLaunchIso: string,
  offsetDays = 0,
  overrideIso?: string
): string {
  if (overrideIso && overrideIso.trim().length > 0) {
    const parsedOverride = Date.parse(overrideIso);
    if (Number.isFinite(parsedOverride)) {
      return new Date(parsedOverride).toISOString();
    }
  }
  const baseMs = Date.parse(dropLaunchIso);
  const safeBase = Number.isFinite(baseMs)
    ? baseMs
    : Date.parse("2026-12-01T14:30:00.000Z");
  return new Date(safeBase + offsetDays * 24 * 60 * 60 * 1000).toISOString();
}

export function coreGarmentToProduct(
  garment: CoreGarment,
  swatch: CoreSwatch
): Product {
  return {
    _id: `${garment._id}-${swatch.id}`,
    title: `${garment.title} — ${swatch.name.toUpperCase()}`,
    slug: `${garment._id}-${swatch.id}`,
    serialCode: `${garment.serialCode}-${swatch.id.slice(0, 3).toUpperCase()}`,
    tier: "small-batch",
    priceInr: garment.priceInr,
    totalUnits: 25,
    remainingUnits: garment.inStock ? 25 : 0,
    isMystery: false,
    gsmWeight: garment.gsmWeight,
    fabric: garment.fabric,
    craftsmanship: garment.craftsmanship,
    sizes: garment.sizes,
    description: garment.description,
    imageUrl: swatch.imageUrl,
    creatorCredit: "KNITX CORE WARDROBE",
    productionDays: garment.productionDays,
  };
}
