import type { Product } from "./types";
import {
  DEFAULT_CAMPAIGN_STUDIO_CONFIG,
  DEFAULT_CHATBOT_CONFIG,
  DEFAULT_CORE_PALETTE,
  DEFAULT_CORE_STORE_CONFIG,
  DEFAULT_ENGAGEMENT_CONFIG,
  DEFAULT_LAUNCH_SEQUENCE,
  DEFAULT_PREVIEW_ACCESS,
  DEFAULT_SITE_ACCESS,
  DEFAULT_SUB_BRANDS_CONFIG,
  DEFAULT_THEME_CONFIG,
  type CampaignStudioConfig,
  type CoreGarment,
  type CoreStoreConfig,
  type CoreSwatch,
  type EngagementConfig,
  type SiteAccessConfig,
  type StorefrontConfigV2Extension,
  type SubBrandsConfig,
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
  subBrands: SubBrandsConfig;
}

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  brandName: "KNITX",
  accentColor: "#E11D2E",
  announcementEnabled: false,
  announcementText:
    "KNITX CORE LIVE · HEAVYWEIGHT HOODIES, SWEATSHIRTS & JOGGERS · GARMENT-DYED COLORWAYS",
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
    "Heavyweight hoodies, sweatshirts, and joggers in curated mineral colorways with subtle signature KNITX branding.",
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
  configUpdatedAt: 0,
  theme: DEFAULT_THEME_CONFIG,
  siteAccess: DEFAULT_SITE_ACCESS,
  coreStore: DEFAULT_CORE_STORE_CONFIG,
  engagement: DEFAULT_ENGAGEMENT_CONFIG,
  campaignStudio: DEFAULT_CAMPAIGN_STUDIO_CONFIG,
  subBrands: DEFAULT_SUB_BRANDS_CONFIG,
  launchSequence: DEFAULT_LAUNCH_SEQUENCE,
  previewAccess: DEFAULT_PREVIEW_ACCESS,
  chatbot: DEFAULT_CHATBOT_CONFIG,
};

type CoreSwatchMap = Record<
  string,
  { imageUrl: string; hasDedicatedPhoto: boolean }
>;

const HOODIE_PULLOVER_SWATCH_MAP: CoreSwatchMap = {
  "washed-obsidian": {
    imageUrl: "/images/v13-core-hoodie-obsidian.jpg",
    hasDedicatedPhoto: true,
  },
  "chalk-bone": {
    imageUrl: "/images/core/core-hoodie-chalk-bone.jpg",
    hasDedicatedPhoto: true,
  },
  "mineral-slate": {
    imageUrl: "/images/v12-core-hoodie-slate.jpg",
    hasDedicatedPhoto: true,
  },
  "sage-stone": {
    imageUrl: "/images/core/core-hoodie-sage-stone.jpg",
    hasDedicatedPhoto: true,
  },
  "midnight-navy": {
    imageUrl: "/images/core/core-zip-midnight-navy.jpg",
    hasDedicatedPhoto: false,
  },
  "crimson-rust": {
    imageUrl: "/images/core/core-hoodie-crimson-rust.jpg",
    hasDedicatedPhoto: true,
  },
  "warm-sand": {
    imageUrl: "/images/v13-core-sweatshirt-sand.jpg",
    hasDedicatedPhoto: false,
  },
  "deep-espresso": {
    imageUrl: "/images/v13-core-jogger-set.jpg",
    hasDedicatedPhoto: false,
  },
};

const HOODIE_ZIP_SWATCH_MAP: CoreSwatchMap = {
  ...HOODIE_PULLOVER_SWATCH_MAP,
  "midnight-navy": {
    imageUrl: "/images/core/core-zip-midnight-navy.jpg",
    hasDedicatedPhoto: true,
  },
};

const SWEATSHIRT_SWATCH_MAP: CoreSwatchMap = {
  "washed-obsidian": {
    imageUrl: "/images/v13-core-hoodie-obsidian.jpg",
    hasDedicatedPhoto: false,
  },
  "chalk-bone": {
    imageUrl: "/images/core/core-sweatshirt-chalk-bone.jpg",
    hasDedicatedPhoto: true,
  },
  "warm-sand": {
    imageUrl: "/images/v13-core-sweatshirt-sand.jpg",
    hasDedicatedPhoto: true,
  },
  "mineral-slate": {
    imageUrl: "/images/v12-core-hoodie-slate.jpg",
    hasDedicatedPhoto: false,
  },
  "deep-espresso": {
    imageUrl: "/images/v13-core-jogger-set.jpg",
    hasDedicatedPhoto: false,
  },
  "sage-stone": {
    imageUrl: "/images/v12-core-campaign-duo.jpg",
    hasDedicatedPhoto: false,
  },
  "midnight-navy": {
    imageUrl: "/images/v13-core-navy-rust-duo.jpg",
    hasDedicatedPhoto: false,
  },
  "crimson-rust": {
    imageUrl: "/images/core/core-hoodie-crimson-rust.jpg",
    hasDedicatedPhoto: false,
  },
};

const JOGGER_SWATCH_MAP: CoreSwatchMap = {
  "washed-obsidian": {
    imageUrl: "/images/core/core-jogger-obsidian.jpg",
    hasDedicatedPhoto: true,
  },
  "mineral-slate": {
    imageUrl: "/images/core/core-jogger-mineral-slate.jpg",
    hasDedicatedPhoto: true,
  },
  "deep-espresso": {
    imageUrl: "/images/v13-core-jogger-set.jpg",
    hasDedicatedPhoto: true,
  },
  "chalk-bone": {
    imageUrl: "/images/core/core-sweatshirt-chalk-bone.jpg",
    hasDedicatedPhoto: false,
  },
  "warm-sand": {
    imageUrl: "/images/v13-core-sweatshirt-sand.jpg",
    hasDedicatedPhoto: false,
  },
  "sage-stone": {
    imageUrl: "/images/v12-core-campaign-duo.jpg",
    hasDedicatedPhoto: false,
  },
  "midnight-navy": {
    imageUrl: "/images/v13-core-navy-rust-duo.jpg",
    hasDedicatedPhoto: false,
  },
  "crimson-rust": {
    imageUrl: "/images/core/core-hoodie-crimson-rust.jpg",
    hasDedicatedPhoto: false,
  },
};

function buildStarterSwatches(
  swatchMap: CoreSwatchMap,
  fallbackImage: string
): CoreSwatch[] {
  return DEFAULT_CORE_PALETTE.map((color) => {
    const mapped = swatchMap[color.id];
    return {
      id: color.id,
      name: color.name,
      hex: color.hex,
      ...(color.borderHex ? { borderHex: color.borderHex } : {}),
      imageUrl: mapped?.imageUrl ?? fallbackImage,
      hasDedicatedPhoto: mapped?.hasDedicatedPhoto ?? false,
    };
  });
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
    season: "winter",
    swatches: buildStarterSwatches(
      HOODIE_PULLOVER_SWATCH_MAP,
      "/images/v13-core-hoodie-obsidian.jpg"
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
      "Clean, sculptural sweatshirt with reverse-side flatlock shoulder reinforcement and a thick ribbed neckline across curated mineral colorways.",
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
    season: "winter",
    swatches: buildStarterSwatches(
      SWEATSHIRT_SWATCH_MAP,
      "/images/v13-core-sweatshirt-sand.jpg"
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
    season: "winter",
    swatches: buildStarterSwatches(
      JOGGER_SWATCH_MAP,
      "/images/v13-core-jogger-set.jpg"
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
    season: "winter",
    swatches: buildStarterSwatches(
      HOODIE_ZIP_SWATCH_MAP,
      "/images/core/core-zip-midnight-navy.jpg"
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
      "Tonal mineral garment dye across curated mineral tones",
      "Pre-shrunk studio finish",
    ],
    sizes: ["S", "M", "L", "XL"],
    productionDays: 5,
    defaultSwatchId: "chalk-bone",
    inStock: true,
    season: "winter",
    swatches: buildStarterSwatches(
      SWEATSHIRT_SWATCH_MAP,
      "/images/core/core-sweatshirt-chalk-bone.jpg"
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
    season: "winter",
    swatches: buildStarterSwatches(
      JOGGER_SWATCH_MAP,
      "/images/core/core-jogger-mineral-slate.jpg"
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
