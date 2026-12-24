export type ThemePresetId =
  | "signature"
  | "christmas"
  | "new_year"
  | "holi"
  | "diwali"
  | "monsoon_noir"
  | "desert_travertine"
  | "cyber_obsidian"
  | "collection"
  | "drop"
  | "custom";

export type AmbientEffect =
  | "none"
  | "snow"
  | "sparkles"
  | "holi_powder"
  | "rain"
  | "embers"
  | "confetti";

export type AmbientIntensity = "subtle" | "medium" | "festive";

export type ThemeTypographyMood =
  | "brutalist"
  | "editorial"
  | "cyber"
  | "luxury_minimal";

export type ThemeSurfaceTexture =
  | "clean"
  | "grain"
  | "draft_grid"
  | "dot_matrix"
  | "radial_glow"
  | "mesh_gradient";

export type ThemeCardStyle =
  | "sharp_gallery"
  | "glass_frosted"
  | "brutalist_stamp"
  | "elevated_editorial";

export type ThemeBorderRadius = "none" | "micro" | "soft" | "pill";

export type ThemeButtonStyle =
  | "solid"
  | "outline"
  | "glow"
  | "brutalist_shadow";

export type ThemeHeroTreatment =
  | "cinematic_vignette"
  | "accent_duotone"
  | "spotlight_beam"
  | "scanline_noir"
  | "festive_frame";

export type ThemeDisplayTracking = "tight" | "normal" | "wide";

export type ThemeNavbarStyle =
  | "glass_float"
  | "solid_minimal"
  | "floating_pill"
  | "inverted_bar";

export type ThemeDisplayFont =
  | "anton"
  | "syne"
  | "instrument_serif"
  | "space_grotesk"
  | "mono";

export type ThemeBodyFont = "space_grotesk" | "mono" | "instrument_serif";

export type ThemeHeadingCase = "uppercase" | "normal";

export type ThemeDisplayScale = "compact" | "editorial" | "monumental";

export type ThemeCardAspect = "portrait_4_5" | "tall_3_4" | "square_1_1";

export type ThemeBorderWidth = "hairline" | "bold";

export type ThemeMotionStyle = "snappy" | "editorial_slow" | "reduced";

export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentForeground: string;
  border: string;
}

export interface SavedCustomTheme {
  id: string;
  name: string;
  palette: ThemePalette;
  gradientFrom?: string;
  gradientTo?: string;
  typographyMood: ThemeTypographyMood;
  displayTracking: ThemeDisplayTracking;
  surfaceTexture: ThemeSurfaceTexture;
  cardStyle: ThemeCardStyle;
  borderRadius: ThemeBorderRadius;
  buttonStyle: ThemeButtonStyle;
  heroTreatment: ThemeHeroTreatment;
  ambientEffect: AmbientEffect;
  ambientIntensity: AmbientIntensity;
  seasonalBadgeText?: string;
  navbarStyle?: ThemeNavbarStyle;
  displayFont?: ThemeDisplayFont;
  bodyFont?: ThemeBodyFont;
  headingCase?: ThemeHeadingCase;
  displayScale?: ThemeDisplayScale;
  cardAspect?: ThemeCardAspect;
  borderWidth?: ThemeBorderWidth;
  heroScrimOpacity?: number;
  textureOpacity?: number;
  particleSpeed?: number;
  particleOpacity?: number;
  motionStyle?: ThemeMotionStyle;
  announcementBg?: string;
  announcementInk?: string;
  createdAt: string;
}

export interface ThemeConfig {
  activePreset: ThemePresetId;
  activeCollectionThemeId?: string;
  activeDropThemeId?: string;
  customPalette: ThemePalette;
  ambientEffect: AmbientEffect;
  ambientIntensity: AmbientIntensity;
  seasonalBadgeText?: string;
  allowRouteThemeOverride: boolean;
  typographyMood: ThemeTypographyMood;
  surfaceTexture: ThemeSurfaceTexture;
  cardStyle: ThemeCardStyle;
  borderRadius: ThemeBorderRadius;
  buttonStyle: ThemeButtonStyle;
  heroTreatment: ThemeHeroTreatment;
  gradientFrom: string;
  gradientTo: string;
  displayTracking: ThemeDisplayTracking;
  navbarStyle: ThemeNavbarStyle;
  displayFont: ThemeDisplayFont;
  bodyFont: ThemeBodyFont;
  headingCase: ThemeHeadingCase;
  displayScale: ThemeDisplayScale;
  cardAspect: ThemeCardAspect;
  borderWidth: ThemeBorderWidth;
  heroScrimOpacity: number;
  textureOpacity: number;
  particleSpeed: number;
  particleOpacity: number;
  motionStyle: ThemeMotionStyle;
  announcementBg: string;
  announcementInk: string;
  savedPresets: SavedCustomTheme[];
}

export interface ResolvedThemeVisuals {
  presetId: ThemePresetId;
  palette: ThemePalette;
  gradientFrom: string;
  gradientTo: string;
  typographyMood: ThemeTypographyMood;
  displayTracking: ThemeDisplayTracking;
  surfaceTexture: ThemeSurfaceTexture;
  cardStyle: ThemeCardStyle;
  borderRadius: ThemeBorderRadius;
  buttonStyle: ThemeButtonStyle;
  heroTreatment: ThemeHeroTreatment;
  ambientEffect: AmbientEffect;
  ambientIntensity: AmbientIntensity;
  seasonalBadgeText: string;
  navbarStyle: ThemeNavbarStyle;
  displayFont: ThemeDisplayFont;
  bodyFont: ThemeBodyFont;
  headingCase: ThemeHeadingCase;
  displayScale: ThemeDisplayScale;
  cardAspect: ThemeCardAspect;
  borderWidth: ThemeBorderWidth;
  heroScrimOpacity: number;
  textureOpacity: number;
  particleSpeed: number;
  particleOpacity: number;
  motionStyle: ThemeMotionStyle;
  announcementBg: string;
  announcementInk: string;
  cssRadius: string;
  cssCardShadow: string;
  cssBtnShadow: string;
  cssFontDisplay: string;
  cssFontBody: string;
  cssTrackingDisplay: string;
  cssDisplayScale: string;
  cssCardAspect: string;
  cssBorderWidth: string;
  cssHeroScrim: string;
  cssTextureOpacity: string;
}

export type GateStatus =
  | "live"
  | "coming_soon_dated"
  | "coming_soon_undated"
  | "hidden";

export type ManagedPageKey =
  | "home"
  | "core"
  | "prive"
  | "drops"
  | "archive"
  | "vote"
  | "submit"
  | "atelier";

export interface ComingSoonGate {
  status: GateStatus;
  launchDate?: string;
  headline: string;
  subline: string;
  eyebrow?: string;
  navBadge?: string;
  showEmailSignup: boolean;
  showOfferWidget: boolean;
  allowWaitlistAccessCode: boolean;
  showTrailerButton?: boolean;
  backgroundImage?: string;
}

export interface SubBrandThemeTokens {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentForeground: string;
  border: string;
  displayFont: "instrument_serif" | "syne" | "anton";
}

export interface CoreSubBrandConfig {
  enabled: boolean;
  showInNav: boolean;
  name: string;
  navLabel: string;
  tagline: string;
}

export interface PriveSubBrandConfig {
  enabled: boolean;
  showInNav: boolean;
  status: GateStatus;
  name: string;
  navLabel: string;
  eyebrow: string;
  tagline: string;
  launchDate: string;
  trailerEnabled: boolean;
  glimpseMode?: "sealed" | "handmade_glimpses" | "live";
  backgroundImage: string;
  palette: SubBrandThemeTokens;
}

export type LaunchPhaseId =
  | "phase_1_coming_soon"
  | "phase_2_core_preorder"
  | "phase_3_core_live"
  | "phase_4_prive_glimpses"
  | "phase_5_prive_live";

export interface LaunchPhaseEntry {
  id: LaunchPhaseId;
  label: string;
  subtitle: string;
  targetDate: string;
  showCountdown: boolean;
  offerWheelEnabled: boolean;
  notes: string;
}

export interface LaunchSequenceConfig {
  activePhase: LaunchPhaseId;
  phases: LaunchPhaseEntry[];
}

export interface PreviewAccessConfig {
  enabled: boolean;
  previewCode: string;
  testerEmails: string[];
}

export interface SubBrandsConfig {
  core: CoreSubBrandConfig;
  prive: PriveSubBrandConfig;
}

export type HomeSectionType =
  | "hero"
  | "drops"
  | "core"
  | "atelier"
  | "waitlist"
  | "community_diptych"
  | "offer_game"
  | "editorial_banner"
  | "fabric_manifesto"
  | "lookbook_marquee"
  | "campaign_film"
  | "manifesto_ticker"
  | "founder_quote"
  | "membership_perks"
  | "drops_coming_soon"
  | "core_spotlight_grid"
  | "archive_preview"
  | "split_campaign_feature"
  | "social_proof_press"
  | "edition_vault_ticker"
  | "kinetic_runway_deck"
  | "atelier_dissection"
  | "craft_before_after"
  | "live_fabric_loom"
  | "horizontal_lookbook_reel"
  | "interactive_gsm_lab"
  | "prive_spotlight_cinema";

export type HomeLayoutPresetId =
  | "editorial_flagship"
  | "kinetic_runway"
  | "core_atelier"
  | "prive_cinema";

export interface HomeLayoutPreset {
  id: HomeLayoutPresetId;
  shortLabel: string;
  name: string;
  tagline: string;
  bestFor: string;
  activeSectionIds: string[];
  wireframeBlocks: string[];
}

export interface HomeSectionItem {
  id: string;
  type: HomeSectionType;
  label: string;
  enabled: boolean;
  order: number;
  customTitle?: string;
  customSubtitle?: string;
  customCtaLabel?: string;
  customCtaHref?: string;
}

export type ProductCardDesign =
  | "gallery_frameless"
  | "editorial_poster"
  | "atelier_spec"
  | "split_monolith"
  | "floating_lookbook";

export type CorePageLayout =
  | "editorial_lookbook"
  | "minimal_grid"
  | "split_showcase";

export type PrivePageLayout =
  | "obsidian_salon"
  | "atelier_lookbook"
  | "minimal_gallery";

export type DropsPageLayout =
  | "flagship_runway"
  | "compact_catalog"
  | "lookbook_split";

export type ArchivePageLayout =
  | "museum_grid"
  | "editorial_timeline"
  | "vault_index";

export type AtelierPageLayout =
  | "brand_manifesto"
  | "minimal_studio"
  | "fabric_dossier";

export type VotePageLayout = "ballot_grid" | "editorial_list";

export type SubmitPageLayout = "split_studio" | "focused_single";

export type ComingSoonPageLayout =
  | "cinematic_full"
  | "minimal_typo"
  | "split_editorial";

export interface PageLayoutsConfig {
  core: CorePageLayout;
  prive: PrivePageLayout;
  drops: DropsPageLayout;
  archive: ArchivePageLayout;
  atelier: AtelierPageLayout;
  vote: VotePageLayout;
  submit: SubmitPageLayout;
  comingSoon: ComingSoonPageLayout;
}

export interface PageLayoutOption<T extends string = string> {
  id: T;
  name: string;
  tagline: string;
  recommended?: boolean;
  wireframeBlocks: string[];
}

export interface ChatbotConfig {
  enabled: boolean;
  assistantName: string;
  welcomeMessage: string;
  supportEmail: string;
  quickPrompts: string[];
}

export interface SiteAccessConfig {
  siteWideComingSoon: boolean;
  siteGate: ComingSoonGate;
  pages: Record<ManagedPageKey, ComingSoonGate>;
  homeFocus: "core_first" | "drops_first" | "split";
  homeDropsDisplay:
    | "hidden"
    | "coming_soon_banner"
    | "teaser_strip"
    | "full_hero";
  navOrder: ManagedPageKey[];
  homeSections: HomeSectionItem[];
  productCardDesign: ProductCardDesign;
  activeHomeLayoutPreset?: HomeLayoutPresetId;
  pageLayouts: PageLayoutsConfig;
}

export interface CoreColor {
  id: string;
  name: string;
  hex: string;
  borderHex?: string;
  active: boolean;
  order: number;
}

export interface CoreCollection {
  id: string;
  slug: string;
  title: string;
  shortTagline: string;
  badge?: string;
  coverImageUrl: string;
  categories: string[];
  garmentIds?: string[];
  featuredOnCoreHero: boolean;
  status: "live" | "coming_soon";
  themeOverride?: Partial<ThemePalette>;
  order: number;
}

export interface CoreSwatch {
  id: string;
  name: string;
  hex: string;
  borderHex?: string;
  imageUrl: string;
  hasDedicatedPhoto?: boolean;
}

export interface CoreGarment {
  _id: string;
  serialCode: string;
  title: string;
  category:
    | "Hoodie"
    | "Sweatshirt"
    | "Jogger"
    | "Tee"
    | "Zip"
    | "Crewneck"
    | "Trouser"
    | "Long Sleeve"
    | "Cap"
    | "Sock"
    | string;
  priceInr: number;
  gsmWeight: string;
  fabric: string;
  fit: string;
  description: string;
  craftsmanship: string[];
  sizes: string[];
  productionDays: number;
  defaultSwatchId: string;
  swatches: CoreSwatch[];
  inStock: boolean;
  season?: "summer" | "winter" | "forever";
  orderMode?: "inherit" | "preorder" | "in_stock" | "sold_out";
}

export interface CoreStoreConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  accessMode: "open" | "community" | "locked";
  palette: CoreColor[];
  categories: string[];
  collections: CoreCollection[];
  garments?: CoreGarment[];
  bundleDiscountInr: number;
  setBuilderEnabled: boolean;
  setBuilderTitle: string;
  setBuilderSubtitle: string;
  gsmRangeLabel: string;
  orderMode: "preorder" | "in_stock";
  preorderShipDate: string;
  preorderBadgeText: string;
  preorderBatchCap: number;
  preorderClaimedCount: number;
}

export type OfferGameType =
  | "none"
  | "vault_scratch"
  | "color_spin"
  | "mystery_tile";

export interface OfferRewardTier {
  id: string;
  label: string;
  codePrefix: string;
  discountType: "flat_inr" | "percent" | "free_shipping" | "early_access";
  discountValue: number;
  weight: number;
  active: boolean;
}

export interface EngagementConfig {
  promoBannerEnabled: boolean;
  promoBannerText: string;
  promoCode?: string;
  gameEnabled: boolean;
  gameType: OfferGameType;
  gameTitle: string;
  gameSubtitle: string;
  requireEmailToPlay: boolean;
  onePlayPerEmail: boolean;
  rewards: OfferRewardTier[];
}

export type CampaignCutId =
  | "knitx_manifesto"
  | "core_launch"
  | "drops_glimpse"
  | "core_8_colors"
  | "festive_campaign"
  | "coming_soon_loop";

export type TrailerAspect = "16:9" | "9:16" | "1:1";

export interface CampaignStudioConfig {
  featuredCut: CampaignCutId;
  embedTeaserOnHome: boolean;
  embedLoopOnComingSoon: boolean;
  allowDropsClearPhotosInTeasers: boolean;
  customHeadlineOverride?: string;
  customCtaLabel?: string;
  showAudioToggle: boolean;
}

export interface LeadRecord {
  _id: string;
  email: string;
  name?: string;
  source: string;
  pageKey?: string;
  rewardCode?: string;
  createdAt: string;
}

export interface StorefrontConfigV2Extension {
  configVersion: number;
  configUpdatedAt: number;
  theme: ThemeConfig;
  siteAccess: SiteAccessConfig;
  coreStore: CoreStoreConfig;
  engagement: EngagementConfig;
  campaignStudio: CampaignStudioConfig;
  subBrands: SubBrandsConfig;
  launchSequence: LaunchSequenceConfig;
  previewAccess: PreviewAccessConfig;
  chatbot: ChatbotConfig;
}

export const MANAGED_PAGE_KEYS: readonly ManagedPageKey[] = [
  "home",
  "core",
  "prive",
  "drops",
  "archive",
  "vote",
  "submit",
  "atelier",
] as const;

export const NAV_PAGE_KEYS: readonly ManagedPageKey[] = [
  "core",
  "prive",
  "drops",
  "archive",
  "vote",
  "submit",
  "atelier",
] as const;

export const PRIVE_PAGE_KEYS = [
  "prive",
  "drops",
  "archive",
  "vote",
  "submit",
] as const;

export const HOUSE_NAV_KEYS = ["core", "prive", "atelier"] as const;

export function isPriveRouteKey(
  key: ManagedPageKey | null | undefined
): boolean {
  if (!key) return false;
  return (PRIVE_PAGE_KEYS as readonly string[]).includes(key);
}

export interface ResolvedGateResult {
  gate: ComingSoonGate;
  pageKey: ManagedPageKey;
  brandMode: "site" | "core" | "prive";
}

export function resolveEffectiveGate(
  siteAccess: SiteAccessConfig,
  subBrands: SubBrandsConfig,
  coreEnabledFlag: boolean,
  pageKey: ManagedPageKey | null
): ResolvedGateResult | null {
  if (siteAccess.siteWideComingSoon) {
    return {
      gate: siteAccess.siteGate,
      pageKey: pageKey || "home",
      brandMode: "site",
    };
  }

  if (!pageKey) {
    return null;
  }

  if (pageKey === "core") {
    if (!coreEnabledFlag || subBrands.core.enabled === false) {
      return {
        gate: { ...siteAccess.pages.core, status: "coming_soon_undated" },
        pageKey: "core",
        brandMode: "core",
      };
    }
    if (siteAccess.pages.core.status !== "live") {
      return {
        gate: siteAccess.pages.core,
        pageKey: "core",
        brandMode: "core",
      };
    }
    return null;
  }

  if (isPriveRouteKey(pageKey)) {
    const priveEnabled = subBrands.prive.enabled !== false;
    if (
      priveEnabled &&
      subBrands.prive.glimpseMode === "handmade_glimpses" &&
      (pageKey === "prive" || pageKey === "drops")
    ) {
      return null;
    }

    const priveStatus: GateStatus = !priveEnabled
      ? "coming_soon_undated"
      : subBrands.prive.status ||
        siteAccess.pages.prive.status ||
        "coming_soon_undated";

    if (priveStatus !== "live") {
      return {
        gate: {
          ...siteAccess.pages.prive,
          status: priveStatus,
          eyebrow: siteAccess.pages.prive.eyebrow || subBrands.prive.eyebrow,
          launchDate:
            siteAccess.pages.prive.launchDate || subBrands.prive.launchDate,
          showTrailerButton:
            siteAccess.pages.prive.showTrailerButton ??
            subBrands.prive.trailerEnabled ??
            true,
          backgroundImage:
            siteAccess.pages.prive.backgroundImage ||
            subBrands.prive.backgroundImage,
        },
        pageKey: "prive",
        brandMode: "prive",
      };
    }

    if (pageKey !== "prive") {
      const pageGate = siteAccess.pages[pageKey];
      if (pageGate && pageGate.status !== "live") {
        return {
          gate: {
            ...pageGate,
            showTrailerButton:
              pageGate.showTrailerButton ??
              subBrands.prive.trailerEnabled ??
              true,
            backgroundImage:
              pageGate.backgroundImage || subBrands.prive.backgroundImage,
          },
          pageKey,
          brandMode: "prive",
        };
      }
    }

    return null;
  }

  const houseGate = siteAccess.pages[pageKey];
  if (houseGate && houseGate.status !== "live") {
    return {
      gate: houseGate,
      pageKey,
      brandMode: "site",
    };
  }

  return null;
}

export type BuiltinThemePresetId = Exclude<
  ThemePresetId,
  "collection" | "drop" | "custom"
>;

export interface ThemePresetDefinition {
  label: string;
  description: string;
  defaultAmbient: AmbientEffect;
  defaultIntensity: AmbientIntensity;
  palette: ThemePalette;
  gradientFrom: string;
  gradientTo: string;
  typographyMood: ThemeTypographyMood;
  displayTracking: ThemeDisplayTracking;
  surfaceTexture: ThemeSurfaceTexture;
  cardStyle: ThemeCardStyle;
  borderRadius: ThemeBorderRadius;
  buttonStyle: ThemeButtonStyle;
  heroTreatment: ThemeHeroTreatment;
  navbarStyle: ThemeNavbarStyle;
  displayFont: ThemeDisplayFont;
  bodyFont: ThemeBodyFont;
  headingCase: ThemeHeadingCase;
  displayScale: ThemeDisplayScale;
  cardAspect: ThemeCardAspect;
  borderWidth: ThemeBorderWidth;
  heroScrimOpacity: number;
  textureOpacity: number;
  particleSpeed: number;
  particleOpacity: number;
  motionStyle: ThemeMotionStyle;
  announcementBg: string;
  announcementInk: string;
}

export const THEME_PRESETS: Record<
  BuiltinThemePresetId,
  ThemePresetDefinition
> = {
  signature: {
    label: "Signature Gallery",
    description: "Alabaster white canvas, obsidian ink, and KNITX crimson.",
    defaultAmbient: "none",
    defaultIntensity: "subtle",
    palette: {
      bg: "#FFFFFF",
      surface: "#F4F4F5",
      ink: "#0A0A0A",
      muted: "#666666",
      accent: "#E11D2E",
      accentForeground: "#FFFFFF",
      border: "#E5E5E7",
    },
    gradientFrom: "#FFFFFF",
    gradientTo: "#F4F4F5",
    typographyMood: "cyber",
    displayTracking: "tight",
    surfaceTexture: "clean",
    cardStyle: "sharp_gallery",
    borderRadius: "none",
    buttonStyle: "solid",
    heroTreatment: "cinematic_vignette",
    navbarStyle: "solid_minimal",
    displayFont: "syne",
    bodyFont: "space_grotesk",
    headingCase: "uppercase",
    displayScale: "editorial",
    cardAspect: "portrait_4_5",
    borderWidth: "hairline",
    heroScrimOpacity: 44,
    textureOpacity: 35,
    particleSpeed: 1.0,
    particleOpacity: 0.75,
    motionStyle: "snappy",
    announcementBg: "#0A0A0A",
    announcementInk: "#FFFFFF",
  },
  christmas: {
    label: "Christmas Edition",
    description: "Warm ivory wool, deep evergreen ink, crimson & snow.",
    defaultAmbient: "snow",
    defaultIntensity: "festive",
    palette: {
      bg: "#F9F7F3",
      surface: "#EFECE4",
      ink: "#10231B",
      muted: "#4E6358",
      accent: "#B91C1C",
      accentForeground: "#FFFFFF",
      border: "#D7D2C5",
    },
    gradientFrom: "#F9F7F3",
    gradientTo: "#E8E1D3",
    typographyMood: "editorial",
    displayTracking: "normal",
    surfaceTexture: "grain",
    cardStyle: "elevated_editorial",
    borderRadius: "soft",
    buttonStyle: "solid",
    heroTreatment: "festive_frame",
    navbarStyle: "glass_float",
    displayFont: "instrument_serif",
    bodyFont: "space_grotesk",
    headingCase: "normal",
    displayScale: "editorial",
    cardAspect: "tall_3_4",
    borderWidth: "hairline",
    heroScrimOpacity: 44,
    textureOpacity: 40,
    particleSpeed: 0.9,
    particleOpacity: 0.85,
    motionStyle: "editorial_slow",
    announcementBg: "#10231B",
    announcementInk: "#F9F7F3",
  },
  new_year: {
    label: "New Year Nocturne",
    description: "Jet obsidian evening canvas with champagne gold hardware.",
    defaultAmbient: "sparkles",
    defaultIntensity: "festive",
    palette: {
      bg: "#0B0B0D",
      surface: "#151519",
      ink: "#F7F5F0",
      muted: "#A1A1AA",
      accent: "#D4AF37",
      accentForeground: "#0B0B0D",
      border: "#27272E",
    },
    gradientFrom: "#0B0B0D",
    gradientTo: "#1F1B14",
    typographyMood: "luxury_minimal",
    displayTracking: "wide",
    surfaceTexture: "radial_glow",
    cardStyle: "glass_frosted",
    borderRadius: "micro",
    buttonStyle: "glow",
    heroTreatment: "spotlight_beam",
    navbarStyle: "glass_float",
    displayFont: "space_grotesk",
    bodyFont: "space_grotesk",
    headingCase: "uppercase",
    displayScale: "monumental",
    cardAspect: "tall_3_4",
    borderWidth: "hairline",
    heroScrimOpacity: 56,
    textureOpacity: 45,
    particleSpeed: 1.1,
    particleOpacity: 0.85,
    motionStyle: "editorial_slow",
    announcementBg: "#D4AF37",
    announcementInk: "#0B0B0D",
  },
  holi: {
    label: "Holi Pigment",
    description: "Clean daylight gallery canvas with vibrant gulal magenta.",
    defaultAmbient: "holi_powder",
    defaultIntensity: "festive",
    palette: {
      bg: "#FFFFFF",
      surface: "#FAF5FF",
      ink: "#111113",
      muted: "#5B5B66",
      accent: "#E11D74",
      accentForeground: "#FFFFFF",
      border: "#EADBF5",
    },
    gradientFrom: "#FFF0F7",
    gradientTo: "#F3E8FF",
    typographyMood: "brutalist",
    displayTracking: "tight",
    surfaceTexture: "mesh_gradient",
    cardStyle: "brutalist_stamp",
    borderRadius: "soft",
    buttonStyle: "brutalist_shadow",
    heroTreatment: "accent_duotone",
    navbarStyle: "floating_pill",
    displayFont: "anton",
    bodyFont: "space_grotesk",
    headingCase: "uppercase",
    displayScale: "monumental",
    cardAspect: "portrait_4_5",
    borderWidth: "bold",
    heroScrimOpacity: 42,
    textureOpacity: 55,
    particleSpeed: 1.2,
    particleOpacity: 0.8,
    motionStyle: "snappy",
    announcementBg: "#E11D74",
    announcementInk: "#FFFFFF",
  },
  diwali: {
    label: "Diwali Amber",
    description: "Deep charcoal velvet, warm marigold gold, and floating embers.",
    defaultAmbient: "embers",
    defaultIntensity: "festive",
    palette: {
      bg: "#110D0A",
      surface: "#1C1510",
      ink: "#FAF3E8",
      muted: "#B5A392",
      accent: "#F59E0B",
      accentForeground: "#110D0A",
      border: "#33261C",
    },
    gradientFrom: "#1A1109",
    gradientTo: "#2D180A",
    typographyMood: "editorial",
    displayTracking: "normal",
    surfaceTexture: "radial_glow",
    cardStyle: "elevated_editorial",
    borderRadius: "micro",
    buttonStyle: "glow",
    heroTreatment: "spotlight_beam",
    navbarStyle: "glass_float",
    displayFont: "instrument_serif",
    bodyFont: "space_grotesk",
    headingCase: "normal",
    displayScale: "monumental",
    cardAspect: "tall_3_4",
    borderWidth: "hairline",
    heroScrimOpacity: 54,
    textureOpacity: 45,
    particleSpeed: 0.9,
    particleOpacity: 0.85,
    motionStyle: "editorial_slow",
    announcementBg: "#F59E0B",
    announcementInk: "#110D0A",
  },
  monsoon_noir: {
    label: "Monsoon Noir",
    description: "Storm slate concrete, cold silver-slate hardware, and diagonal rain.",
    defaultAmbient: "rain",
    defaultIntensity: "medium",
    palette: {
      bg: "#090C10",
      surface: "#11161D",
      ink: "#E6EDF3",
      muted: "#8B949E",
      accent: "#D4D4D8",
      accentForeground: "#09090B",
      border: "#212832",
    },
    gradientFrom: "#090C10",
    gradientTo: "#0F1B29",
    typographyMood: "brutalist",
    displayTracking: "tight",
    surfaceTexture: "dot_matrix",
    cardStyle: "brutalist_stamp",
    borderRadius: "none",
    buttonStyle: "outline",
    heroTreatment: "scanline_noir",
    navbarStyle: "inverted_bar",
    displayFont: "anton",
    bodyFont: "mono",
    headingCase: "uppercase",
    displayScale: "editorial",
    cardAspect: "portrait_4_5",
    borderWidth: "bold",
    heroScrimOpacity: 60,
    textureOpacity: 42,
    particleSpeed: 1.5,
    particleOpacity: 0.78,
    motionStyle: "snappy",
    announcementBg: "#D4D4D8",
    announcementInk: "#09090B",
  },
  desert_travertine: {
    label: "Desert Travertine",
    description: "Sun-baked travertine limestone, umber ink, and raw terracotta.",
    defaultAmbient: "none",
    defaultIntensity: "subtle",
    palette: {
      bg: "#F4EFE6",
      surface: "#EAE2D4",
      ink: "#1C1713",
      muted: "#6B5F54",
      accent: "#A84B2F",
      accentForeground: "#FAF7F2",
      border: "#D5CAB8",
    },
    gradientFrom: "#F4EFE6",
    gradientTo: "#E4D9C7",
    typographyMood: "editorial",
    displayTracking: "normal",
    surfaceTexture: "grain",
    cardStyle: "elevated_editorial",
    borderRadius: "micro",
    buttonStyle: "solid",
    heroTreatment: "cinematic_vignette",
    navbarStyle: "solid_minimal",
    displayFont: "instrument_serif",
    bodyFont: "space_grotesk",
    headingCase: "normal",
    displayScale: "monumental",
    cardAspect: "tall_3_4",
    borderWidth: "hairline",
    heroScrimOpacity: 42,
    textureOpacity: 32,
    particleSpeed: 0.8,
    particleOpacity: 0.65,
    motionStyle: "editorial_slow",
    announcementBg: "#1C1713",
    announcementInk: "#F4EFE6",
  },
  cyber_obsidian: {
    label: "Cyber Obsidian",
    description: "Carbon-black monolith canvas with chartreuse acid hardware.",
    defaultAmbient: "sparkles",
    defaultIntensity: "medium",
    palette: {
      bg: "#050608",
      surface: "#0E1015",
      ink: "#F2F5F8",
      muted: "#8C95A4",
      accent: "#C8F200",
      accentForeground: "#050608",
      border: "#1F242D",
    },
    gradientFrom: "#050608",
    gradientTo: "#10161D",
    typographyMood: "cyber",
    displayTracking: "tight",
    surfaceTexture: "dot_matrix",
    cardStyle: "brutalist_stamp",
    borderRadius: "none",
    buttonStyle: "brutalist_shadow",
    heroTreatment: "scanline_noir",
    navbarStyle: "floating_pill",
    displayFont: "anton",
    bodyFont: "mono",
    headingCase: "uppercase",
    displayScale: "monumental",
    cardAspect: "square_1_1",
    borderWidth: "bold",
    heroScrimOpacity: 58,
    textureOpacity: 48,
    particleSpeed: 1.3,
    particleOpacity: 0.82,
    motionStyle: "snappy",
    announcementBg: "#C8F200",
    announcementInk: "#050608",
  },
};

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  activePreset: "signature",
  activeCollectionThemeId: "",
  activeDropThemeId: "",
  customPalette: { ...THEME_PRESETS.signature.palette },
  ambientEffect: THEME_PRESETS.signature.defaultAmbient,
  ambientIntensity: THEME_PRESETS.signature.defaultIntensity,
  seasonalBadgeText: "",
  allowRouteThemeOverride: true,
  typographyMood: THEME_PRESETS.signature.typographyMood,
  surfaceTexture: THEME_PRESETS.signature.surfaceTexture,
  cardStyle: THEME_PRESETS.signature.cardStyle,
  borderRadius: THEME_PRESETS.signature.borderRadius,
  buttonStyle: THEME_PRESETS.signature.buttonStyle,
  heroTreatment: THEME_PRESETS.signature.heroTreatment,
  gradientFrom: THEME_PRESETS.signature.gradientFrom,
  gradientTo: THEME_PRESETS.signature.gradientTo,
  displayTracking: THEME_PRESETS.signature.displayTracking,
  navbarStyle: THEME_PRESETS.signature.navbarStyle,
  displayFont: THEME_PRESETS.signature.displayFont,
  bodyFont: THEME_PRESETS.signature.bodyFont,
  headingCase: THEME_PRESETS.signature.headingCase,
  displayScale: THEME_PRESETS.signature.displayScale,
  cardAspect: THEME_PRESETS.signature.cardAspect,
  borderWidth: THEME_PRESETS.signature.borderWidth,
  heroScrimOpacity: THEME_PRESETS.signature.heroScrimOpacity,
  textureOpacity: THEME_PRESETS.signature.textureOpacity,
  particleSpeed: THEME_PRESETS.signature.particleSpeed,
  particleOpacity: THEME_PRESETS.signature.particleOpacity,
  motionStyle: THEME_PRESETS.signature.motionStyle,
  announcementBg: THEME_PRESETS.signature.announcementBg,
  announcementInk: THEME_PRESETS.signature.announcementInk,
  savedPresets: [],
};

export const DEFAULT_CORE_PALETTE: CoreColor[] = [
  {
    id: "washed-obsidian",
    name: "Washed Obsidian",
    hex: "#161618",
    active: true,
    order: 0,
  },
  {
    id: "chalk-bone",
    name: "Chalk Bone",
    hex: "#F2EFE9",
    borderHex: "#D4D0C8",
    active: true,
    order: 1,
  },
  {
    id: "mineral-slate",
    name: "Mineral Slate",
    hex: "#6E7378",
    active: true,
    order: 2,
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    hex: "#C8BFA8",
    borderHex: "#B7AE97",
    active: true,
    order: 3,
  },
  {
    id: "deep-espresso",
    name: "Deep Espresso",
    hex: "#332924",
    active: true,
    order: 4,
  },
  {
    id: "sage-stone",
    name: "Sage Stone",
    hex: "#6D7469",
    active: true,
    order: 5,
  },
  {
    id: "midnight-navy",
    name: "Midnight Navy",
    hex: "#1B2432",
    active: true,
    order: 6,
  },
  {
    id: "crimson-rust",
    name: "Crimson Rust",
    hex: "#6E1D24",
    active: true,
    order: 7,
  },
];

export const DEFAULT_CORE_COLLECTIONS: CoreCollection[] = [
  {
    id: "heavyweight-hoodies",
    slug: "heavyweight-hoodies",
    title: "HEAVYWEIGHT HOODIES",
    shortTagline: "460 GSM structured boxy French terry silhouettes.",
    badge: "01 · CORE",
    coverImageUrl: "/images/v13-core-hoodie-obsidian.jpg",
    categories: ["Hoodie", "Zip"],
    featuredOnCoreHero: true,
    status: "live",
    order: 0,
  },
  {
    id: "studio-sweatshirts",
    slug: "studio-sweatshirts",
    title: "STUDIO SWEATSHIRTS",
    shortTagline: "440 GSM clean architectural crewnecks.",
    badge: "02 · CORE",
    coverImageUrl: "/images/v13-core-sweatshirt-sand.jpg",
    categories: ["Sweatshirt", "Crewneck"],
    featuredOnCoreHero: true,
    status: "live",
    order: 1,
  },
  {
    id: "daily-joggers",
    slug: "daily-joggers",
    title: "DAILY JOGGERS",
    shortTagline: "400 GSM wide-drape and cuffed fleece bottoms.",
    badge: "03 · CORE",
    coverImageUrl: "/images/v13-core-jogger-set.jpg",
    categories: ["Jogger", "Trouser"],
    featuredOnCoreHero: true,
    status: "live",
    order: 2,
  },
  {
    id: "monochrome-sets",
    slug: "monochrome-sets",
    title: "MONOCHROME SETS",
    shortTagline: "Matched top and jogger sets across curated mineral tones.",
    badge: "04 · SETS",
    coverImageUrl: "/images/v13-core-navy-rust-duo.jpg",
    categories: ["Hoodie", "Sweatshirt", "Jogger", "Crewneck", "Trouser"],
    featuredOnCoreHero: true,
    status: "live",
    order: 3,
  },
];

export const DEFAULT_CORE_STORE_CONFIG: CoreStoreConfig = {
  enabled: true,
  title: "KNITX CORE",
  subtitle:
    "Heavyweight hoodies, sweatshirts, tees, and joggers in curated mineral colorways with subtle signature KNITX branding.",
  accessMode: "open",
  palette: DEFAULT_CORE_PALETTE,
  categories: ["Tee", "Cap", "Sock", "Hoodie", "Sweatshirt", "Jogger"],
  collections: DEFAULT_CORE_COLLECTIONS,
  bundleDiscountInr: 0,
  setBuilderEnabled: true,
  setBuilderTitle: "BUILD YOUR MONOCHROME SET",
  setBuilderSubtitle: "COMPLETE-THE-SET STUDIO · CORE PAIRING",
  gsmRangeLabel: "240–460 GSM",
  orderMode: "in_stock",
  preorderShipDate: "",
  preorderBadgeText: "PRE-ORDER · FOUNDING BATCH",
  preorderBatchCap: 100,
  preorderClaimedCount: 0,
};

export const HOME_SECTION_CATALOG: ReadonlyArray<{
  type: HomeSectionType;
  defaultLabel: string;
  description: string;
  repeatable: boolean;
}> = [
  {
    type: "hero",
    defaultLabel: "Full-Bleed Hero",
    description: "Editorial 100svh campaign hero with optional future countdown.",
    repeatable: false,
  },
  {
    type: "drops",
    defaultLabel: "Edition 01 Drops",
    description: "Drop lookbook grid or classified coming soon banner.",
    repeatable: false,
  },
  {
    type: "core",
    defaultLabel: "KNITX Core",
    description: "Compact Core wardrobe showcase with garment-dyed mineral tones & collage.",
    repeatable: false,
  },
  {
    type: "atelier",
    defaultLabel: "Sunlit Atelier",
    description: "Cut-to-order manufacturing philosophy & 3-column metrics.",
    repeatable: false,
  },
  {
    type: "waitlist",
    defaultLabel: "Community Waitlist",
    description: "Priority access pass & inline waitlist registration block.",
    repeatable: false,
  },
  {
    type: "community_diptych",
    defaultLabel: "Vote / Submit Diptych",
    description: "Full-bleed 50/50 Vote & Submit split with Archive ribbon.",
    repeatable: false,
  },
  {
    type: "offer_game",
    defaultLabel: "Offer Mini-Game",
    description: "Optional interactive perk reveal widget when enabled in Admin.",
    repeatable: false,
  },
  {
    type: "editorial_banner",
    defaultLabel: "Editorial Banner",
    description: "Custom headline, subline, and CTA editorial statement strip.",
    repeatable: true,
  },
  {
    type: "fabric_manifesto",
    defaultLabel: "Textile & GSM Spec Bar",
    description: "Heavyweight fabric architecture & dye-lot specs",
    repeatable: false,
  },
  {
    type: "lookbook_marquee",
    defaultLabel: "Editorial Lookbook Strip",
    description: "4-frame campaign photography strip linking Core & Drops",
    repeatable: false,
  },
  {
    type: "campaign_film",
    defaultLabel: "Campaign Film Teaser",
    description: "Widescreen House Film preview linking into /trailer",
    repeatable: false,
  },
  {
    type: "manifesto_ticker",
    defaultLabel: "Studio Manifesto Ticker",
    description: "High-contrast architectural spec ribbon across the page",
    repeatable: false,
  },
  {
    type: "founder_quote",
    defaultLabel: "House Manifesto Quote",
    description: "Minimalist editorial pull-quote interlude (editable copy)",
    repeatable: false,
  },
  {
    type: "membership_perks",
    defaultLabel: "Collector & Core Standards",
    description: "3-column architectural breakdown of house standards",
    repeatable: false,
  },
  {
    type: "drops_coming_soon",
    defaultLabel: "Drops Coming Soon Showcase",
    description:
      "Classified dark runway teaser for upcoming Drops with conditional countdown & waitlist CTA",
    repeatable: false,
  },
  {
    type: "core_spotlight_grid",
    defaultLabel: "Core Best-Sellers Spotlight",
    description: "3-piece direct shoppable KNITX Core showcase cards",
    repeatable: false,
  },
  {
    type: "archive_preview",
    defaultLabel: "Editions Archive Timeline",
    description:
      "Horizontal roadmap of Editions, Core, Community Ballot & Residency",
    repeatable: false,
  },
  {
    type: "split_campaign_feature",
    defaultLabel: "50/50 Editorial Campaign Feature",
    description: "Split lookbook photo + editable headline, body & CTA",
    repeatable: true,
  },
  {
    type: "social_proof_press",
    defaultLabel: "House Craft Metrics Strip",
    description:
      "4-column heavyweight GSM, zero-deadstock & India craft ledger",
    repeatable: false,
  },
  {
    type: "edition_vault_ticker",
    defaultLabel: "Dual Kinetic Runway Ticker",
    description:
      "Counter-scrolling monumental display typography & atelier serial wall",
    repeatable: false,
  },
  {
    type: "kinetic_runway_deck",
    defaultLabel: "Expanding Runway Curtain",
    description:
      "5-panel hover-expanding editorial fashion accordion lookbook",
    repeatable: false,
  },
  {
    type: "atelier_dissection",
    defaultLabel: "Garment X-Ray Anatomy Studio",
    description:
      "Interactive 5-pin garment dissection inspector with live GSM comparator",
    repeatable: false,
  },
  {
    type: "craft_before_after",
    defaultLabel: "Drops vs Core Split Curtain",
    description:
      "Interactive draggable before/after comparator between Drops & Core worlds",
    repeatable: false,
  },
  {
    type: "live_fabric_loom",
    defaultLabel: "3D Collector Pass Studio",
    description:
      "Interactive 3D-tilt brushed obsidian collector pass with live name engraving",
    repeatable: false,
  },
  {
    type: "horizontal_lookbook_reel",
    defaultLabel: "Horizontal Lookbook Filmstrip",
    description:
      "Pinned horizontal scroll lookbook filmstrip across Core & Privé editorial plates",
    repeatable: false,
  },
  {
    type: "interactive_gsm_lab",
    defaultLabel: "Interactive Fabric & GSM Weave Lab",
    description:
      "Tactile fabric density selector with animated yarn weave loupe and drape specs",
    repeatable: false,
  },
  {
    type: "prive_spotlight_cinema",
    defaultLabel: "Cursor-Torch Privé Spotlight Salon",
    description:
      "Obsidian salon teaser with cursor-torch illumination and serial provenance",
    repeatable: false,
  },
];

export const DEFAULT_HOME_SECTIONS: HomeSectionItem[] = [
  {
    id: "home-hero",
    type: "hero",
    label: "Full-Bleed Hero",
    enabled: true,
    order: 0,
  },
  {
    id: "home-split-campaign-feature",
    type: "split_campaign_feature",
    label: "Two Houses Diptych (Core & Privé)",
    enabled: true,
    order: 1,
  },
  {
    id: "home-core-spotlight-grid",
    type: "core_spotlight_grid",
    label: "Core Wardrobe Lookbook Grid",
    enabled: true,
    order: 2,
  },
  {
    id: "home-atelier",
    type: "atelier",
    label: "Sunlit Atelier",
    enabled: true,
    order: 3,
  },
  {
    id: "home-waitlist",
    type: "waitlist",
    label: "Community Waitlist",
    enabled: true,
    order: 4,
  },
  {
    id: "home-horizontal-lookbook-reel",
    type: "horizontal_lookbook_reel",
    label: "Horizontal Lookbook Filmstrip",
    enabled: false,
    order: 5,
  },
  {
    id: "home-atelier-dissection",
    type: "atelier_dissection",
    label: "Garment Craft Study",
    enabled: false,
    order: 6,
  },
  {
    id: "home-prive-spotlight-cinema",
    type: "prive_spotlight_cinema",
    label: "Cursor-Torch Privé Spotlight Salon",
    enabled: false,
    order: 7,
  },
  {
    id: "home-interactive-gsm-lab",
    type: "interactive_gsm_lab",
    label: "Interactive Fabric & GSM Weave Lab",
    enabled: false,
    order: 8,
  },
  {
    id: "home-drops",
    type: "drops",
    label: "Edition 01 Drops",
    enabled: false,
    order: 9,
  },
  {
    id: "home-core",
    type: "core",
    label: "KNITX Core",
    enabled: false,
    order: 10,
  },
  {
    id: "home-community-diptych",
    type: "community_diptych",
    label: "Vote / Submit Diptych",
    enabled: false,
    order: 11,
  },
  {
    id: "home-kinetic-runway-deck",
    type: "kinetic_runway_deck",
    label: "Expanding Runway Curtain",
    enabled: false,
    order: 12,
  },
  {
    id: "home-edition-vault-ticker",
    type: "edition_vault_ticker",
    label: "Dual Kinetic Runway Ticker",
    enabled: false,
    order: 13,
  },
  {
    id: "home-craft-before-after",
    type: "craft_before_after",
    label: "Drops vs Core Split Curtain",
    enabled: false,
    order: 14,
  },
  {
    id: "home-live-fabric-loom",
    type: "live_fabric_loom",
    label: "3D Collector Pass Studio",
    enabled: false,
    order: 15,
  },
  {
    id: "home-drops-coming-soon",
    type: "drops_coming_soon",
    label: "Drops Coming Soon Showcase",
    enabled: false,
    order: 16,
  },
  {
    id: "home-fabric-manifesto",
    type: "fabric_manifesto",
    label: "Textile & GSM Spec Bar",
    enabled: false,
    order: 17,
  },
  {
    id: "home-lookbook-marquee",
    type: "lookbook_marquee",
    label: "Editorial Lookbook Strip",
    enabled: false,
    order: 18,
  },
  {
    id: "home-campaign-film",
    type: "campaign_film",
    label: "Campaign Film Teaser",
    enabled: false,
    order: 19,
  },
  {
    id: "home-manifesto-ticker",
    type: "manifesto_ticker",
    label: "Studio Manifesto Ticker",
    enabled: false,
    order: 20,
  },
  {
    id: "home-founder-quote",
    type: "founder_quote",
    label: "House Manifesto Quote",
    enabled: false,
    order: 21,
    customTitle: "WEIGHT YOU FEEL BEFORE YOU READ THE LABEL.",
    customSubtitle:
      "Heavyweight combed Indian terry and strictly numbered editions — cut only when claimed.",
  },
  {
    id: "home-membership-perks",
    type: "membership_perks",
    label: "Collector & Core Standards",
    enabled: false,
    order: 22,
  },
  {
    id: "home-offer-game",
    type: "offer_game",
    label: "Interactive Offer Mini-Game",
    enabled: false,
    order: 23,
  },
  {
    id: "home-archive-preview",
    type: "archive_preview",
    label: "Editions Archive Timeline",
    enabled: false,
    order: 24,
  },
  {
    id: "home-social-proof-press",
    type: "social_proof_press",
    label: "House Craft Metrics Strip",
    enabled: false,
    order: 25,
  },
];

export const HOME_LAYOUT_PRESETS: ReadonlyArray<HomeLayoutPreset> = [
  {
    id: "editorial_flagship",
    shortLabel: "Default 1",
    name: "Editorial Flagship",
    tagline:
      "Clean 5-act flagship layout with consistent gallery palette, Core spotlight, House craft, and waitlist.",
    bestFor:
      "Brand launch, uncluttered storytelling, and direct Core + waitlist flow",
    activeSectionIds: [
      "home-hero",
      "home-split-campaign-feature",
      "home-core-spotlight-grid",
      "home-atelier",
      "home-waitlist",
    ],
    wireframeBlocks: [
      "Hero",
      "Two Houses",
      "Core Grid",
      "Atelier",
      "Waitlist",
    ],
  },
  {
    id: "kinetic_runway",
    shortLabel: "Default 2",
    name: "Kinetic Runway",
    tagline:
      "High-motion runway curtain, kinetic ticker, pinned horizontal filmstrip, and collector salon.",
    bestFor:
      "Campaign premieres, visual lookbook drops, and kinetic motion showcases",
    activeSectionIds: [
      "home-hero",
      "home-edition-vault-ticker",
      "home-kinetic-runway-deck",
      "home-horizontal-lookbook-reel",
      "home-prive-spotlight-cinema",
      "home-campaign-film",
      "home-waitlist",
    ],
    wireframeBlocks: [
      "Hero",
      "Runway Ticker",
      "Runway Curtain",
      "Filmstrip",
      "Privé Salon",
      "Film",
      "Waitlist",
    ],
  },
  {
    id: "core_atelier",
    shortLabel: "Default 3",
    name: "Core Atelier Boutique",
    tagline:
      "Shop-first Core catalog spotlight paired with the Interactive GSM Weave Lab and garment craft.",
    bestFor:
      "Everyday Core releases, fabric education, and direct add-to-bag flow",
    activeSectionIds: [
      "home-hero",
      "home-core-spotlight-grid",
      "home-interactive-gsm-lab",
      "home-atelier-dissection",
      "home-core",
      "home-atelier",
      "home-waitlist",
    ],
    wireframeBlocks: [
      "Hero",
      "Core Grid",
      "GSM Lab",
      "Craft Study",
      "Core Wardrobe",
      "Atelier",
      "Waitlist",
    ],
  },
  {
    id: "prive_cinema",
    shortLabel: "Default 4",
    name: "Privé Cinema & Hype",
    tagline:
      "Obsidian collector sanctuary with cursor-torch spotlight, Editions reveal, and Community Ballot.",
    bestFor:
      "Limited numbered editions, 1-of-1 previews, and invitation-only Privé waves",
    activeSectionIds: [
      "home-hero",
      "home-prive-spotlight-cinema",
      "home-drops",
      "home-horizontal-lookbook-reel",
      "home-community-diptych",
      "home-archive-preview",
      "home-waitlist",
    ],
    wireframeBlocks: [
      "Hero",
      "Privé Salon",
      "Editions",
      "Filmstrip",
      "Vote / Submit",
      "Archive",
      "Waitlist",
    ],
  },
];

export const PRODUCT_CARD_DESIGNS: ReadonlyArray<{
  id: ProductCardDesign;
  name: string;
  tagline: string;
  bestFor: string;
}> = [
  {
    id: "gallery_frameless",
    name: "V12 SSENSE Gallery",
    tagline: "Borderless 3:4 lookbook plate with slide-up action bar.",
    bestFor: "Pure gallery minimalism",
  },
  {
    id: "editorial_poster",
    name: "Runway Poster",
    tagline: "Full-bleed 3:4 image with overlaid title, GSM spec, and price.",
    bestFor: "High-impact campaign drops",
  },
  {
    id: "atelier_spec",
    name: "Swiss Atelier Spec",
    tagline: "Hairline ledger header with serial code, GSM weight, and ruled footer.",
    bestFor: "Technical garment specs",
  },
  {
    id: "split_monolith",
    name: "Noir Split Monolith",
    tagline: "3:4 studio frame joined seamlessly to a jet-black lower plaque.",
    bestFor: "Bold high-contrast editions",
  },
  {
    id: "floating_lookbook",
    name: "Museum Floating Plinth",
    tagline: "Uncluttered museum plinth with centered typography & 24px rule.",
    bestFor: "Archival 1-of-1 showcase",
  },
];

export const DEFAULT_SUB_BRANDS_CONFIG: SubBrandsConfig = {
  core: {
    enabled: true,
    showInNav: true,
    name: "KNITX CORE",
    navLabel: "CORE",
    tagline:
      "Everyday heavyweight Indian essentials crafted in garment-dyed French terry.",
  },
  prive: {
    enabled: true,
    showInNav: true,
    status: "coming_soon_undated",
    name: "KNITX PRIVÉ",
    navLabel: "PRIVÉ",
    eyebrow: "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON",
    tagline:
      "Numbered handmade drops, 1-of-1 archive pieces, and exclusive community releases.",
    launchDate: "",
    trailerEnabled: true,
    glimpseMode: "sealed",
    backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    palette: {
      bg: "#070709",
      surface: "#111114",
      ink: "#F5F0E8",
      muted: "#9D9589",
      accent: "#C9A96E",
      accentForeground: "#070709",
      border: "#262320",
      displayFont: "instrument_serif",
    },
  },
};

export const DEFAULT_LAUNCH_SEQUENCE: LaunchSequenceConfig = {
  activePhase: "phase_3_core_live",
  phases: [
    {
      id: "phase_1_coming_soon",
      label: "Phase 1 · Whole-Site Coming Soon",
      subtitle: "Full-screen editorial launch gate & founding waitlist",
      targetDate: "",
      showCountdown: true,
      offerWheelEnabled: false,
      notes: "Capture founding waitlist leads and referral shares before opening.",
    },
    {
      id: "phase_2_core_preorder",
      label: "Phase 2 · KNITX Core Pre-Order",
      subtitle: "Founding Core batch pre-order while Privé stays sealed",
      targetDate: "",
      showCountdown: false,
      offerWheelEnabled: false,
      notes: "Open Core garments for pre-order reservations with batch tracking.",
    },
    {
      id: "phase_3_core_live",
      label: "Phase 3 · KNITX Core Live",
      subtitle: "Core open for immediate orders · Privé sealed",
      targetDate: "",
      showCountdown: false,
      offerWheelEnabled: false,
      notes: "Core wardrobe shipping in-stock; Privé drops remain gated.",
    },
    {
      id: "phase_4_prive_glimpses",
      label: "Phase 4 · Privé Handmade Glimpses",
      subtitle: "Core live + Privé silhouette glimpses & waitlist",
      targetDate: "",
      showCountdown: true,
      offerWheelEnabled: false,
      notes: "Reveal veiled handmade Privé teasers and capture drop interest.",
    },
    {
      id: "phase_5_prive_live",
      label: "Phase 5 · Full House Live",
      subtitle: "Both KNITX Core & KNITX Privé open",
      targetDate: "",
      showCountdown: false,
      offerWheelEnabled: false,
      notes: "Unlock full Privé salon, drops, archive, voting, and residency.",
    },
  ],
};

export const DEFAULT_PAGE_LAYOUTS: PageLayoutsConfig = {
  core: "editorial_lookbook",
  prive: "obsidian_salon",
  drops: "flagship_runway",
  archive: "museum_grid",
  atelier: "brand_manifesto",
  vote: "ballot_grid",
  submit: "split_studio",
  comingSoon: "cinematic_full",
};

export const PAGE_LAYOUT_CATALOG: {
  core: ReadonlyArray<PageLayoutOption<CorePageLayout>>;
  prive: ReadonlyArray<PageLayoutOption<PrivePageLayout>>;
  drops: ReadonlyArray<PageLayoutOption<DropsPageLayout>>;
  archive: ReadonlyArray<PageLayoutOption<ArchivePageLayout>>;
  atelier: ReadonlyArray<PageLayoutOption<AtelierPageLayout>>;
  vote: ReadonlyArray<PageLayoutOption<VotePageLayout>>;
  submit: ReadonlyArray<PageLayoutOption<SubmitPageLayout>>;
  comingSoon: ReadonlyArray<PageLayoutOption<ComingSoonPageLayout>>;
} = {
  core: [
    {
      id: "editorial_lookbook",
      name: "Editorial Lookbook",
      tagline: "Clean header, collection strip, sticky filters, and 3/4-column gallery grid.",
      recommended: true,
      wireframeBlocks: ["Header", "Collections", "Filters", "Grid", "Set Builder"],
    },
    {
      id: "minimal_grid",
      name: "Minimal Shop Grid",
      tagline: "Skips banners to put filter pills and shoppable products immediately above the fold.",
      wireframeBlocks: ["Compact Title", "Filters", "4-Col Grid"],
    },
    {
      id: "split_showcase",
      name: "Magazine Split Showcase",
      tagline: "50/50 editorial header followed by wide horizontal cards with specs and quick-add.",
      wireframeBlocks: ["Split Hero", "Filters", "Horizontal Cards", "Set Builder"],
    },
  ],
  prive: [
    {
      id: "obsidian_salon",
      name: "Obsidian Salon",
      tagline: "Full-bleed dark editorial hero, 4-world gallery, artisan veil, and membership pass.",
      recommended: true,
      wireframeBlocks: ["Full Hero", "Worlds", "Artisan Veil", "Apply"],
    },
    {
      id: "atelier_lookbook",
      name: "Atelier Split Lookbook",
      tagline: "50/50 serif monograph paired with a framed portrait lookbook plate and salon pieces.",
      wireframeBlocks: ["Split Hero", "Curated Pieces", "Apply"],
    },
    {
      id: "minimal_gallery",
      name: "Minimal Monograph",
      tagline: "Centered obsidian typographic header with quiet gallery rows and compact apply card.",
      wireframeBlocks: ["Centered Type", "Gallery", "Apply"],
    },
  ],
  drops: [
    {
      id: "flagship_runway",
      name: "Flagship Runway Grid",
      tagline: "Edition campaign header, filter bar, and configurable product card grid.",
      recommended: true,
      wireframeBlocks: ["Campaign Header", "Filters", "Drop Cards"],
    },
    {
      id: "compact_catalog",
      name: "Compact Catalog",
      tagline: "Streamlined single-row header leading straight into a dense 4-column edition grid.",
      wireframeBlocks: ["Inline Title", "Filters", "4-Col Grid"],
    },
    {
      id: "lookbook_split",
      name: "Alternating Lookbook Rows",
      tagline: "Wide side-by-side photography, craft specs, unit counts, and claim actions per piece.",
      wireframeBlocks: ["Header", "Split Row 1", "Split Row 2"],
    },
  ],
  archive: [
    {
      id: "museum_grid",
      name: "Museum Gallery",
      tagline: "Header with active edition ledger, 4-column preview plates, and chronological timeline.",
      recommended: true,
      wireframeBlocks: ["Header + Ledger", "4-Col Plates", "Timeline"],
    },
    {
      id: "editorial_timeline",
      name: "Timeline First",
      tagline: "Highlights the edition roadmap first with oversized milestone cards above the plates.",
      wireframeBlocks: ["Header", "Roadmap Timeline", "Plates"],
    },
    {
      id: "vault_index",
      name: "Swiss Vault Index",
      tagline: "Minimalist ruled tabular ledger with serial codes, tiers, editions, and direct links.",
      wireframeBlocks: ["Header", "Edition Table", "Silhouette Ledger"],
    },
  ],
  atelier: [
    {
      id: "brand_manifesto",
      name: "Brand Manifesto",
      tagline: "Full-scale header, 4-stage production timeline, material specs, and craft plates.",
      recommended: true,
      wireframeBlocks: ["Hero", "4 Stages", "Material Ledger", "Plates"],
    },
    {
      id: "minimal_studio",
      name: "Minimal Studio",
      tagline: "Compact monochrome overview placing production stages beside material specs.",
      wireframeBlocks: ["Header", "Stages | Materials"],
    },
    {
      id: "fabric_dossier",
      name: "Fabric Dossier",
      tagline: "Leads with GSM and textile specifications followed by a 3-column macro photo strip.",
      wireframeBlocks: ["Header", "GSM Dossier", "3-Col Macro Plates"],
    },
  ],
  vote: [
    {
      id: "ballot_grid",
      name: "Ballot Card Grid",
      tagline: "Clean 3-column visual cards for browsing concepts and casting votes.",
      recommended: true,
      wireframeBlocks: ["Header", "Filters", "3-Col Ballot"],
    },
    {
      id: "editorial_list",
      name: "Ranked Leaderboard List",
      tagline: "Horizontal ranked rows with thumbnails, vote-share progress bars, and 1-click voting.",
      wireframeBlocks: ["Header", "Filters", "Ranked Rows"],
    },
  ],
  submit: [
    {
      id: "split_studio",
      name: "Split Residency Studio",
      tagline: "Submission brief and live pitches side-by-side with the creator pitch form.",
      recommended: true,
      wireframeBlocks: ["Brief | Pitch Form", "Recent Submissions"],
    },
    {
      id: "focused_single",
      name: "Focused Single Column",
      tagline: "Centered distraction-free submission form with a compact 3-step brief ribbon.",
      wireframeBlocks: ["3-Step Ribbon", "Centered Form", "Submissions"],
    },
  ],
  comingSoon: [
    {
      id: "cinematic_full",
      name: "Cinematic Full-Bleed",
      tagline: "Single-viewport full-bleed photography with glass countdown, email signup, and trailer.",
      recommended: true,
      wireframeBlocks: ["Full Photo", "Countdown", "Email + Trailer"],
    },
    {
      id: "minimal_typo",
      name: "Minimal Typographic",
      tagline: "Solid monochrome canvas with monumental typography, hairline countdown, and email pill.",
      wireframeBlocks: ["Solid Canvas", "Type Lockup", "Email + Trailer"],
    },
    {
      id: "split_editorial",
      name: "50/50 Split Editorial",
      tagline: "Full-height campaign photo on the left with a clean architectural signup panel on the right.",
      wireframeBlocks: ["Photo | Editorial Panel"],
    },
  ],
};

export const DEFAULT_CHATBOT_CONFIG: ChatbotConfig = {
  enabled: true,
  assistantName: "KNITX Concierge",
  welcomeMessage:
    "Welcome to KNITX. Ask me about sizing, fabric GSM, Core essentials, Privé drops, or pre-orders.",
  supportEmail: "concierge@knitx.in",
  quickPrompts: [
    "Size & fit guide",
    "Explore Core essentials",
    "What is KNITX Privé?",
    "Pre-order & shipping",
  ],
};

export const DEFAULT_PREVIEW_ACCESS: PreviewAccessConfig = {
  enabled: true,
  previewCode: "KNITX-PREVIEW",
  testerEmails: [],
};

export const DEFAULT_SITE_ACCESS: SiteAccessConfig = {
  siteWideComingSoon: false,
  siteGate: {
    status: "coming_soon_undated",
    launchDate: "",
    eyebrow: "KNITX FLAGSHIP · PRIVATE PREVIEW",
    headline: "DESIGNED IN INDIA. BUILT TO STAY.",
    subline:
      "Join the founding list for early entry to KNITX Core and KNITX Privé.",
    navBadge: "",
    showEmailSignup: true,
    showOfferWidget: false,
    allowWaitlistAccessCode: true,
    showTrailerButton: true,
    backgroundImage: "/images/hero-editorial-light.jpg",
  },
  pages: {
    home: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX · CORE FIRST",
      headline: "KNITX FLAGSHIP",
      subline: "Heavyweight Indian streetwear essentials and limited editions.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/hero-editorial-light.jpg",
    },
    core: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX CORE · ESSENTIAL WARDROBE",
      headline: "HEAVYWEIGHT ESSENTIALS",
      subline:
        "Hoodies, sweatshirts, and joggers in curated mineral colorways.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-core-hoodie-obsidian.jpg",
    },
    prive: {
      status: "coming_soon_undated",
      launchDate: "",
      eyebrow: "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON",
      headline: "KNITX PRIVÉ",
      subline:
        "Exclusive numbered drops, 1-of-1 collector works, and private salon releases. Opening by invitation.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    },
    drops: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX PRIVÉ · LIMITED EDITIONS",
      headline: "DROPS ARE COMING SOON",
      subline:
        "Small-batch and one-of-one editions are in development. Join for early notice.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    },
    archive: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX PRIVÉ · EDITIONS ARCHIVE",
      headline: "ARCHIVE OPENING SOON",
      subline:
        "Numbered drop records will unlock alongside Edition 01.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    },
    vote: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX PRIVÉ · COMMUNITY BALLOT",
      headline: "NEXT DROP VOTING SOON",
      subline:
        "Shortlisted creator concepts open for community voting ahead of Drops.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    },
    submit: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX PRIVÉ · CREATOR RESIDENCY",
      headline: "SUBMIT YOUR DESIGN",
      subline:
        "Pitch original streetwear pieces to be sampled and credited by name.",
      navBadge: "",
      showEmailSignup: true,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
      showTrailerButton: true,
      backgroundImage: "/images/v13-drops-shadow-runway.jpg",
    },
    atelier: {
      status: "live",
      launchDate: "",
      eyebrow: "KNITX ATELIER",
      headline: "CUT TO ORDER CRAFT",
      subline:
        "Inspect fabrics, GSM weights, and garment engineering in India.",
      navBadge: "",
      showEmailSignup: false,
      showOfferWidget: false,
      allowWaitlistAccessCode: true,
    },
  },
  homeFocus: "split",
  homeDropsDisplay: "teaser_strip",
  navOrder: [...NAV_PAGE_KEYS],
  homeSections: DEFAULT_HOME_SECTIONS.map((s) => ({ ...s })),
  productCardDesign: "gallery_frameless",
  activeHomeLayoutPreset: "editorial_flagship",
  pageLayouts: { ...DEFAULT_PAGE_LAYOUTS },
};

export const DEFAULT_ENGAGEMENT_CONFIG: EngagementConfig = {
  promoBannerEnabled: false,
  promoBannerText: "KNITX CORE & LIMITED EDITIONS · CRAFTED IN INDIA",
  promoCode: "",
  gameEnabled: false,
  gameType: "vault_scratch",
  gameTitle: "UNLOCK YOUR CORE PERK",
  gameSubtitle: "Enter your email to reveal an instant Core launch offer.",
  requireEmailToPlay: true,
  onePlayPerEmail: true,
  rewards: [
    {
      id: "perk-flat-250",
      label: "₹250 OFF CORE",
      codePrefix: "KX250",
      discountType: "flat_inr",
      discountValue: 250,
      weight: 40,
      active: true,
    },
    {
      id: "perk-pct-10",
      label: "10% LAUNCH OFFER",
      codePrefix: "KX10",
      discountType: "percent",
      discountValue: 10,
      weight: 30,
      active: true,
    },
    {
      id: "perk-ship",
      label: "FREE EXPRESS SHIPPING",
      codePrefix: "KXSHIP",
      discountType: "free_shipping",
      discountValue: 0,
      weight: 20,
      active: true,
    },
    {
      id: "perk-early",
      label: "EARLY DROP PRIORITY PASS",
      codePrefix: "KXPASS",
      discountType: "early_access",
      discountValue: 0,
      weight: 10,
      active: true,
    },
  ],
};

export const DEFAULT_CAMPAIGN_STUDIO_CONFIG: CampaignStudioConfig = {
  featuredCut: "knitx_manifesto",
  embedTeaserOnHome: false,
  embedLoopOnComingSoon: false,
  allowDropsClearPhotosInTeasers: false,
  customHeadlineOverride: "",
  customCtaLabel: "",
  showAudioToggle: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.min(max, Math.max(min, Math.round(value)));
  }
  return fallback;
}

function asFloat(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;
  }
  return fallback;
}

const VALID_THEME_PRESETS: readonly ThemePresetId[] = [
  "signature",
  "christmas",
  "new_year",
  "holi",
  "diwali",
  "monsoon_noir",
  "desert_travertine",
  "cyber_obsidian",
  "collection",
  "drop",
  "custom",
];

const BUILTIN_PRESET_IDS: readonly BuiltinThemePresetId[] = [
  "signature",
  "christmas",
  "new_year",
  "holi",
  "diwali",
  "monsoon_noir",
  "desert_travertine",
  "cyber_obsidian",
];

const VALID_AMBIENT_EFFECTS: readonly AmbientEffect[] = [
  "none",
  "snow",
  "sparkles",
  "holi_powder",
  "rain",
  "embers",
  "confetti",
];

const VALID_AMBIENT_INTENSITIES: readonly AmbientIntensity[] = [
  "subtle",
  "medium",
  "festive",
];

const VALID_TYPOGRAPHY_MOODS: readonly ThemeTypographyMood[] = [
  "brutalist",
  "editorial",
  "cyber",
  "luxury_minimal",
];

const VALID_SURFACE_TEXTURES: readonly ThemeSurfaceTexture[] = [
  "clean",
  "grain",
  "draft_grid",
  "dot_matrix",
  "radial_glow",
  "mesh_gradient",
];

const VALID_CARD_STYLES: readonly ThemeCardStyle[] = [
  "sharp_gallery",
  "glass_frosted",
  "brutalist_stamp",
  "elevated_editorial",
];

const VALID_BORDER_RADII: readonly ThemeBorderRadius[] = [
  "none",
  "micro",
  "soft",
  "pill",
];

const VALID_BUTTON_STYLES: readonly ThemeButtonStyle[] = [
  "solid",
  "outline",
  "glow",
  "brutalist_shadow",
];

const VALID_HERO_TREATMENTS: readonly ThemeHeroTreatment[] = [
  "cinematic_vignette",
  "accent_duotone",
  "spotlight_beam",
  "scanline_noir",
  "festive_frame",
];

const VALID_DISPLAY_TRACKINGS: readonly ThemeDisplayTracking[] = [
  "tight",
  "normal",
  "wide",
];

const VALID_NAVBAR_STYLES: readonly ThemeNavbarStyle[] = [
  "glass_float",
  "solid_minimal",
  "floating_pill",
  "inverted_bar",
];

const VALID_DISPLAY_FONTS: readonly ThemeDisplayFont[] = [
  "anton",
  "syne",
  "instrument_serif",
  "space_grotesk",
  "mono",
];

const VALID_BODY_FONTS: readonly ThemeBodyFont[] = [
  "space_grotesk",
  "mono",
  "instrument_serif",
];

const VALID_HEADING_CASES: readonly ThemeHeadingCase[] = [
  "uppercase",
  "normal",
];

const VALID_DISPLAY_SCALES: readonly ThemeDisplayScale[] = [
  "compact",
  "editorial",
  "monumental",
];

const VALID_CARD_ASPECTS: readonly ThemeCardAspect[] = [
  "portrait_4_5",
  "tall_3_4",
  "square_1_1",
];

const VALID_BORDER_WIDTHS: readonly ThemeBorderWidth[] = [
  "hairline",
  "bold",
];

const VALID_MOTION_STYLES: readonly ThemeMotionStyle[] = [
  "snappy",
  "editorial_slow",
  "reduced",
];

function asEnum<T extends string>(
  value: unknown,
  valid: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && valid.includes(value as T)
    ? (value as T)
    : fallback;
}

function isBuiltinPreset(id: ThemePresetId): id is BuiltinThemePresetId {
  return (BUILTIN_PRESET_IDS as readonly string[]).includes(id);
}

function sanitizePalette(
  raw: unknown,
  fallback: ThemePalette,
  fallbackAccent?: string
): ThemePalette {
  const rec = isRecord(raw) ? raw : {};
  return {
    bg: asString(rec.bg, fallback.bg),
    surface: asString(rec.surface, fallback.surface),
    ink: asString(rec.ink, fallback.ink),
    muted: asString(rec.muted, fallback.muted),
    accent: asString(rec.accent, fallbackAccent || fallback.accent),
    accentForeground: asString(rec.accentForeground, fallback.accentForeground),
    border: asString(rec.border, fallback.border),
  };
}

export function resolveThemePalette(
  theme: ThemeConfig,
  collections: CoreCollection[] = []
): ThemePalette {
  if (theme.activePreset === "collection" && theme.activeCollectionThemeId) {
    const match = collections.find(
      (c) =>
        c.id === theme.activeCollectionThemeId ||
        c.slug === theme.activeCollectionThemeId
    );
    if (match?.themeOverride) {
      return {
        ...THEME_PRESETS.signature.palette,
        ...theme.customPalette,
        ...match.themeOverride,
      };
    }
  }
  if (isBuiltinPreset(theme.activePreset)) {
    return { ...THEME_PRESETS[theme.activePreset].palette };
  }
  return { ...theme.customPalette };
}

export function applyThemePreset(
  theme: ThemeConfig,
  presetId: ThemePresetId
): ThemeConfig {
  if (!isBuiltinPreset(presetId)) {
    return {
      ...theme,
      activePreset: presetId,
    };
  }
  const preset = THEME_PRESETS[presetId];
  return {
    ...theme,
    activePreset: presetId,
    customPalette: { ...preset.palette },
    ambientEffect: preset.defaultAmbient,
    ambientIntensity: preset.defaultIntensity,
    typographyMood: preset.typographyMood,
    displayTracking: preset.displayTracking,
    surfaceTexture: preset.surfaceTexture,
    cardStyle: preset.cardStyle,
    borderRadius: preset.borderRadius,
    buttonStyle: preset.buttonStyle,
    heroTreatment: preset.heroTreatment,
    gradientFrom: preset.gradientFrom,
    gradientTo: preset.gradientTo,
    navbarStyle: preset.navbarStyle,
    displayFont: preset.displayFont,
    bodyFont: preset.bodyFont,
    headingCase: preset.headingCase,
    displayScale: preset.displayScale,
    cardAspect: preset.cardAspect,
    borderWidth: preset.borderWidth,
    heroScrimOpacity: preset.heroScrimOpacity,
    textureOpacity: preset.textureOpacity,
    particleSpeed: preset.particleSpeed,
    particleOpacity: preset.particleOpacity,
    motionStyle: preset.motionStyle,
    announcementBg: preset.announcementBg,
    announcementInk: preset.announcementInk,
  };
}

export function resolveThemeVisuals(
  theme: ThemeConfig,
  collections: CoreCollection[] = []
): ResolvedThemeVisuals {
  const palette = resolveThemePalette(theme, collections);
  const builtin = isBuiltinPreset(theme.activePreset)
    ? THEME_PRESETS[theme.activePreset]
    : THEME_PRESETS.signature;

  const typographyMood = asEnum(
    theme.typographyMood,
    VALID_TYPOGRAPHY_MOODS,
    builtin.typographyMood
  );
  const displayTracking = asEnum(
    theme.displayTracking,
    VALID_DISPLAY_TRACKINGS,
    builtin.displayTracking
  );
  const surfaceTexture = asEnum(
    theme.surfaceTexture,
    VALID_SURFACE_TEXTURES,
    builtin.surfaceTexture
  );
  const cardStyle = asEnum(theme.cardStyle, VALID_CARD_STYLES, builtin.cardStyle);
  const borderRadius = asEnum(
    theme.borderRadius,
    VALID_BORDER_RADII,
    builtin.borderRadius
  );
  const buttonStyle = asEnum(
    theme.buttonStyle,
    VALID_BUTTON_STYLES,
    builtin.buttonStyle
  );
  const heroTreatment = asEnum(
    theme.heroTreatment,
    VALID_HERO_TREATMENTS,
    builtin.heroTreatment
  );
  const ambientEffect = asEnum(
    theme.ambientEffect,
    VALID_AMBIENT_EFFECTS,
    builtin.defaultAmbient
  );
  const ambientIntensity = asEnum(
    theme.ambientIntensity,
    VALID_AMBIENT_INTENSITIES,
    builtin.defaultIntensity
  );

  const navbarStyle = asEnum(
    theme.navbarStyle,
    VALID_NAVBAR_STYLES,
    builtin.navbarStyle
  );
  const moodDefaultFontMap: Record<ThemeTypographyMood, ThemeDisplayFont> = {
    brutalist: "anton",
    editorial: "instrument_serif",
    cyber: "syne",
    luxury_minimal: "space_grotesk",
  };
  const displayFont = asEnum(
    theme.displayFont,
    VALID_DISPLAY_FONTS,
    theme.typographyMood ? moodDefaultFontMap[typographyMood] : builtin.displayFont
  );
  const bodyFont = asEnum(theme.bodyFont, VALID_BODY_FONTS, builtin.bodyFont);
  const headingCase = asEnum(
    theme.headingCase,
    VALID_HEADING_CASES,
    builtin.headingCase
  );
  const displayScale = asEnum(
    theme.displayScale,
    VALID_DISPLAY_SCALES,
    builtin.displayScale
  );
  const cardAspect = asEnum(
    theme.cardAspect,
    VALID_CARD_ASPECTS,
    builtin.cardAspect
  );
  const borderWidth = asEnum(
    theme.borderWidth,
    VALID_BORDER_WIDTHS,
    builtin.borderWidth
  );
  const motionStyle = asEnum(
    theme.motionStyle,
    VALID_MOTION_STYLES,
    builtin.motionStyle
  );

  const heroScrimOpacity = asNumber(
    theme.heroScrimOpacity,
    builtin.heroScrimOpacity,
    0,
    85
  );
  const textureOpacity = asNumber(
    theme.textureOpacity,
    builtin.textureOpacity,
    0,
    100
  );
  const particleSpeed = asFloat(
    theme.particleSpeed,
    builtin.particleSpeed,
    0.4,
    2.2
  );
  const particleOpacity = asFloat(
    theme.particleOpacity,
    builtin.particleOpacity,
    0.15,
    1.0
  );

  const radiusMap: Record<ThemeBorderRadius, string> = {
    none: "0px",
    micro: "4px",
    soft: "12px",
    pill: "24px",
  };

  const cardShadowMap: Record<ThemeCardStyle, string> = {
    sharp_gallery: "none",
    glass_frosted: "0 12px 36px rgba(0, 0, 0, 0.14)",
    brutalist_stamp: `4px 4px 0px ${palette.ink}`,
    elevated_editorial: "0 18px 42px -12px rgba(0, 0, 0, 0.2)",
  };

  const btnShadowMap: Record<ThemeButtonStyle, string> = {
    solid: "none",
    outline: "none",
    glow: `0 0 24px ${palette.accent}66`,
    brutalist_shadow: `3px 3px 0px ${palette.ink}`,
  };

  const displayFontMap: Record<ThemeDisplayFont, string> = {
    anton: 'var(--font-anton), "Anton", Impact, sans-serif',
    syne: 'var(--font-syne), "Syne", sans-serif',
    instrument_serif:
      'var(--font-instrument-serif), "Instrument Serif", Georgia, serif',
    space_grotesk:
      'var(--font-space-grotesk), "Space Grotesk", system-ui, sans-serif',
    mono: 'var(--font-jetbrains-mono), "JetBrains Mono", monospace',
  };

  const bodyFontMap: Record<ThemeBodyFont, string> = {
    space_grotesk:
      'var(--font-space-grotesk), "Space Grotesk", system-ui, sans-serif',
    mono: 'var(--font-jetbrains-mono), "JetBrains Mono", monospace',
    instrument_serif:
      'var(--font-instrument-serif), "Instrument Serif", Georgia, serif',
  };

  const trackingMap: Record<ThemeDisplayTracking, string> = {
    tight: "-0.04em",
    normal: "-0.015em",
    wide: "0.08em",
  };

  const scaleMap: Record<ThemeDisplayScale, string> = {
    compact: "0.88",
    editorial: "1",
    monumental: "1.14",
  };

  const aspectMap: Record<ThemeCardAspect, string> = {
    portrait_4_5: "4 / 5",
    tall_3_4: "3 / 4",
    square_1_1: "1 / 1",
  };

  return {
    presetId: theme.activePreset,
    palette,
    gradientFrom: asString(theme.gradientFrom, builtin.gradientFrom) || palette.bg,
    gradientTo: asString(theme.gradientTo, builtin.gradientTo) || palette.surface,
    typographyMood,
    displayTracking,
    surfaceTexture,
    cardStyle,
    borderRadius,
    buttonStyle,
    heroTreatment,
    ambientEffect,
    ambientIntensity,
    seasonalBadgeText: theme.seasonalBadgeText ?? "",
    navbarStyle,
    displayFont,
    bodyFont,
    headingCase,
    displayScale,
    cardAspect,
    borderWidth,
    heroScrimOpacity,
    textureOpacity,
    particleSpeed,
    particleOpacity,
    motionStyle,
    announcementBg:
      asString(theme.announcementBg, builtin.announcementBg) || palette.ink,
    announcementInk:
      asString(theme.announcementInk, builtin.announcementInk) || palette.bg,
    cssRadius: radiusMap[borderRadius],
    cssCardShadow: cardShadowMap[cardStyle],
    cssBtnShadow: btnShadowMap[buttonStyle],
    cssFontDisplay: displayFontMap[displayFont],
    cssFontBody: bodyFontMap[bodyFont],
    cssTrackingDisplay: trackingMap[displayTracking],
    cssDisplayScale: scaleMap[displayScale],
    cssCardAspect: aspectMap[cardAspect],
    cssBorderWidth: borderWidth === "bold" ? "2px" : "1px",
    cssHeroScrim: (heroScrimOpacity / 100).toFixed(2),
    cssTextureOpacity: (textureOpacity / 100).toFixed(2),
  };
}

export function mergeThemeConfig(
  raw: unknown,
  base: ThemeConfig = DEFAULT_THEME_CONFIG,
  fallbackAccent?: string
): ThemeConfig {
  const rec = isRecord(raw) ? raw : {};
  const activePreset = asEnum(
    rec.activePreset,
    VALID_THEME_PRESETS,
    base.activePreset
  );

  const presetDef = isBuiltinPreset(activePreset)
    ? THEME_PRESETS[activePreset]
    : null;

  const customPalette = sanitizePalette(
    rec.customPalette,
    presetDef ? presetDef.palette : base.customPalette,
    rec.customPalette ? fallbackAccent : undefined
  );

  const savedPresets: SavedCustomTheme[] = Array.isArray(rec.savedPresets)
    ? rec.savedPresets
        .filter(isRecord)
        .slice(0, 24)
        .map((item, idx): SavedCustomTheme => ({
          id: asString(item.id, `custom-theme-${idx + 1}`),
          name: asString(item.name, `Custom Theme ${idx + 1}`).slice(0, 48),
          palette: sanitizePalette(item.palette, customPalette),
          gradientFrom:
            typeof item.gradientFrom === "string"
              ? item.gradientFrom
              : undefined,
          gradientTo:
            typeof item.gradientTo === "string" ? item.gradientTo : undefined,
          typographyMood: asEnum(
            item.typographyMood,
            VALID_TYPOGRAPHY_MOODS,
            base.typographyMood
          ),
          displayTracking: asEnum(
            item.displayTracking,
            VALID_DISPLAY_TRACKINGS,
            base.displayTracking
          ),
          surfaceTexture: asEnum(
            item.surfaceTexture,
            VALID_SURFACE_TEXTURES,
            base.surfaceTexture
          ),
          cardStyle: asEnum(
            item.cardStyle,
            VALID_CARD_STYLES,
            base.cardStyle
          ),
          borderRadius: asEnum(
            item.borderRadius,
            VALID_BORDER_RADII,
            base.borderRadius
          ),
          buttonStyle: asEnum(
            item.buttonStyle,
            VALID_BUTTON_STYLES,
            base.buttonStyle
          ),
          heroTreatment: asEnum(
            item.heroTreatment,
            VALID_HERO_TREATMENTS,
            base.heroTreatment
          ),
          ambientEffect: asEnum(
            item.ambientEffect,
            VALID_AMBIENT_EFFECTS,
            "none"
          ),
          ambientIntensity: asEnum(
            item.ambientIntensity,
            VALID_AMBIENT_INTENSITIES,
            "subtle"
          ),
          seasonalBadgeText:
            typeof item.seasonalBadgeText === "string"
              ? item.seasonalBadgeText
              : undefined,
          navbarStyle: item.navbarStyle
            ? asEnum(item.navbarStyle, VALID_NAVBAR_STYLES, base.navbarStyle)
            : undefined,
          displayFont: item.displayFont
            ? asEnum(item.displayFont, VALID_DISPLAY_FONTS, base.displayFont)
            : undefined,
          bodyFont: item.bodyFont
            ? asEnum(item.bodyFont, VALID_BODY_FONTS, base.bodyFont)
            : undefined,
          headingCase: item.headingCase
            ? asEnum(item.headingCase, VALID_HEADING_CASES, base.headingCase)
            : undefined,
          displayScale: item.displayScale
            ? asEnum(item.displayScale, VALID_DISPLAY_SCALES, base.displayScale)
            : undefined,
          cardAspect: item.cardAspect
            ? asEnum(item.cardAspect, VALID_CARD_ASPECTS, base.cardAspect)
            : undefined,
          borderWidth: item.borderWidth
            ? asEnum(item.borderWidth, VALID_BORDER_WIDTHS, base.borderWidth)
            : undefined,
          heroScrimOpacity:
            typeof item.heroScrimOpacity === "number"
              ? asNumber(item.heroScrimOpacity, base.heroScrimOpacity, 0, 85)
              : undefined,
          textureOpacity:
            typeof item.textureOpacity === "number"
              ? asNumber(item.textureOpacity, base.textureOpacity, 0, 100)
              : undefined,
          particleSpeed:
            typeof item.particleSpeed === "number"
              ? asFloat(item.particleSpeed, base.particleSpeed, 0.4, 2.2)
              : undefined,
          particleOpacity:
            typeof item.particleOpacity === "number"
              ? asFloat(item.particleOpacity, base.particleOpacity, 0.15, 1.0)
              : undefined,
          motionStyle: item.motionStyle
            ? asEnum(item.motionStyle, VALID_MOTION_STYLES, base.motionStyle)
            : undefined,
          announcementBg:
            typeof item.announcementBg === "string"
              ? item.announcementBg
              : undefined,
          announcementInk:
            typeof item.announcementInk === "string"
              ? item.announcementInk
              : undefined,
          createdAt: asString(item.createdAt, new Date(0).toISOString()),
        }))
    : base.savedPresets.map((p) => ({
        ...p,
        palette: { ...p.palette },
      }));

  return {
    activePreset,
    activeCollectionThemeId: asString(
      rec.activeCollectionThemeId,
      base.activeCollectionThemeId ?? ""
    ),
    activeDropThemeId: asString(
      rec.activeDropThemeId,
      base.activeDropThemeId ?? ""
    ),
    customPalette,
    ambientEffect: asEnum(
      rec.ambientEffect,
      VALID_AMBIENT_EFFECTS,
      presetDef ? presetDef.defaultAmbient : base.ambientEffect
    ),
    ambientIntensity: asEnum(
      rec.ambientIntensity,
      VALID_AMBIENT_INTENSITIES,
      presetDef ? presetDef.defaultIntensity : base.ambientIntensity
    ),
    seasonalBadgeText: asString(
      rec.seasonalBadgeText,
      base.seasonalBadgeText ?? ""
    ),
    allowRouteThemeOverride: asBoolean(
      rec.allowRouteThemeOverride,
      base.allowRouteThemeOverride
    ),
    typographyMood: asEnum(
      rec.typographyMood,
      VALID_TYPOGRAPHY_MOODS,
      presetDef ? presetDef.typographyMood : base.typographyMood
    ),
    surfaceTexture: asEnum(
      rec.surfaceTexture,
      VALID_SURFACE_TEXTURES,
      presetDef ? presetDef.surfaceTexture : base.surfaceTexture
    ),
    cardStyle: asEnum(
      rec.cardStyle,
      VALID_CARD_STYLES,
      presetDef ? presetDef.cardStyle : base.cardStyle
    ),
    borderRadius: asEnum(
      rec.borderRadius,
      VALID_BORDER_RADII,
      presetDef ? presetDef.borderRadius : base.borderRadius
    ),
    buttonStyle: asEnum(
      rec.buttonStyle,
      VALID_BUTTON_STYLES,
      presetDef ? presetDef.buttonStyle : base.buttonStyle
    ),
    heroTreatment: asEnum(
      rec.heroTreatment,
      VALID_HERO_TREATMENTS,
      presetDef ? presetDef.heroTreatment : base.heroTreatment
    ),
    gradientFrom: asString(
      rec.gradientFrom,
      presetDef ? presetDef.gradientFrom : base.gradientFrom
    ),
    gradientTo: asString(
      rec.gradientTo,
      presetDef ? presetDef.gradientTo : base.gradientTo
    ),
    displayTracking: asEnum(
      rec.displayTracking,
      VALID_DISPLAY_TRACKINGS,
      presetDef ? presetDef.displayTracking : base.displayTracking
    ),
    navbarStyle: asEnum(
      rec.navbarStyle,
      VALID_NAVBAR_STYLES,
      presetDef ? presetDef.navbarStyle : base.navbarStyle
    ),
    displayFont: asEnum(
      rec.displayFont,
      VALID_DISPLAY_FONTS,
      presetDef ? presetDef.displayFont : base.displayFont
    ),
    bodyFont: asEnum(
      rec.bodyFont,
      VALID_BODY_FONTS,
      presetDef ? presetDef.bodyFont : base.bodyFont
    ),
    headingCase: asEnum(
      rec.headingCase,
      VALID_HEADING_CASES,
      presetDef ? presetDef.headingCase : base.headingCase
    ),
    displayScale: asEnum(
      rec.displayScale,
      VALID_DISPLAY_SCALES,
      presetDef ? presetDef.displayScale : base.displayScale
    ),
    cardAspect: asEnum(
      rec.cardAspect,
      VALID_CARD_ASPECTS,
      presetDef ? presetDef.cardAspect : base.cardAspect
    ),
    borderWidth: asEnum(
      rec.borderWidth,
      VALID_BORDER_WIDTHS,
      presetDef ? presetDef.borderWidth : base.borderWidth
    ),
    heroScrimOpacity: asNumber(
      rec.heroScrimOpacity,
      presetDef ? presetDef.heroScrimOpacity : base.heroScrimOpacity,
      0,
      85
    ),
    textureOpacity: asNumber(
      rec.textureOpacity,
      presetDef ? presetDef.textureOpacity : base.textureOpacity,
      0,
      100
    ),
    particleSpeed: asFloat(
      rec.particleSpeed,
      presetDef ? presetDef.particleSpeed : base.particleSpeed,
      0.4,
      2.2
    ),
    particleOpacity: asFloat(
      rec.particleOpacity,
      presetDef ? presetDef.particleOpacity : base.particleOpacity,
      0.15,
      1.0
    ),
    motionStyle: asEnum(
      rec.motionStyle,
      VALID_MOTION_STYLES,
      presetDef ? presetDef.motionStyle : base.motionStyle
    ),
    announcementBg: asString(
      rec.announcementBg,
      presetDef ? presetDef.announcementBg : base.announcementBg
    ),
    announcementInk: asString(
      rec.announcementInk,
      presetDef ? presetDef.announcementInk : base.announcementInk
    ),
    savedPresets,
  };
}

export function serializeThemePresetJson(theme: ThemeConfig): string {
  const { savedPresets: _omitSaved, ...portable } = theme;
  void _omitSaved;
  return JSON.stringify(
    {
      schema: "knitx-theme-v3",
      theme: portable,
    },
    null,
    2
  );
}

export function parseThemePresetJson(
  rawJson: string,
  baseTheme: ThemeConfig = DEFAULT_THEME_CONFIG
): { ok: true; theme: ThemeConfig } | { ok: false; error: string } {
  const trimmed = typeof rawJson === "string" ? rawJson.trim() : "";
  if (!trimmed) {
    return { ok: false, error: "Theme JSON cannot be empty." };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (!isRecord(parsed)) {
      return { ok: false, error: "Theme JSON must be an object." };
    }
    const candidate = isRecord(parsed.theme) ? parsed.theme : parsed;
    const merged = mergeThemeConfig(candidate, baseTheme);
    return {
      ok: true,
      theme: {
        ...merged,
        savedPresets: baseTheme.savedPresets.map((p) => ({
          ...p,
          palette: { ...p.palette },
        })),
      },
    };
  } catch {
    return { ok: false, error: "Invalid JSON syntax." };
  }
}

function mergeComingSoonGate(
  raw: unknown,
  base: ComingSoonGate
): ComingSoonGate {
  const rec = isRecord(raw) ? raw : {};
  const validStatuses: GateStatus[] = [
    "live",
    "coming_soon_dated",
    "coming_soon_undated",
    "hidden",
  ];
  const status: GateStatus =
    typeof rec.status === "string" &&
    validStatuses.includes(rec.status as GateStatus)
      ? (rec.status as GateStatus)
      : base.status;

  return {
    status,
    launchDate: asString(rec.launchDate, base.launchDate ?? ""),
    eyebrow: asString(rec.eyebrow, base.eyebrow ?? ""),
    headline: asString(rec.headline, base.headline),
    subline: asString(rec.subline, base.subline),
    navBadge: asString(rec.navBadge, base.navBadge ?? ""),
    showEmailSignup: asBoolean(rec.showEmailSignup, base.showEmailSignup),
    showOfferWidget: asBoolean(rec.showOfferWidget, base.showOfferWidget),
    allowWaitlistAccessCode: asBoolean(
      rec.allowWaitlistAccessCode,
      base.allowWaitlistAccessCode
    ),
    showTrailerButton: asBoolean(
      rec.showTrailerButton,
      base.showTrailerButton ?? true
    ),
    backgroundImage: asString(
      rec.backgroundImage,
      base.backgroundImage ?? "/images/hero-editorial-light.jpg"
    ),
  };
}

export function mergeSubBrandsConfig(
  raw: unknown,
  base: SubBrandsConfig = DEFAULT_SUB_BRANDS_CONFIG
): SubBrandsConfig {
  const rec = isRecord(raw) ? raw : {};
  const rawCore = isRecord(rec.core) ? rec.core : {};
  const rawPrive = isRecord(rec.prive) ? rec.prive : {};
  const rawPalette = isRecord(rawPrive.palette) ? rawPrive.palette : {};

  const validStatuses: GateStatus[] = [
    "live",
    "coming_soon_dated",
    "coming_soon_undated",
    "hidden",
  ];
  const priveStatus: GateStatus =
    typeof rawPrive.status === "string" &&
    validStatuses.includes(rawPrive.status as GateStatus)
      ? (rawPrive.status as GateStatus)
      : base.prive.status;

  const validFonts: Array<SubBrandThemeTokens["displayFont"]> = [
    "instrument_serif",
    "syne",
    "anton",
  ];
  const displayFont =
    typeof rawPalette.displayFont === "string" &&
    validFonts.includes(
      rawPalette.displayFont as SubBrandThemeTokens["displayFont"]
    )
      ? (rawPalette.displayFont as SubBrandThemeTokens["displayFont"])
      : base.prive.palette.displayFont;

  const validGlimpseModes = [
    "sealed",
    "handmade_glimpses",
    "live",
  ] as const;
  const glimpseMode: PriveSubBrandConfig["glimpseMode"] =
    typeof rawPrive.glimpseMode === "string" &&
    (validGlimpseModes as readonly string[]).includes(rawPrive.glimpseMode)
      ? (rawPrive.glimpseMode as PriveSubBrandConfig["glimpseMode"])
      : base.prive.glimpseMode ?? "sealed";

  return {
    core: {
      enabled: asBoolean(rawCore.enabled, base.core.enabled),
      showInNav: asBoolean(rawCore.showInNav, base.core.showInNav),
      name: asString(rawCore.name, base.core.name).trim() || base.core.name,
      navLabel:
        asString(rawCore.navLabel, base.core.navLabel).trim() ||
        base.core.navLabel,
      tagline: asString(rawCore.tagline, base.core.tagline),
    },
    prive: {
      enabled: asBoolean(rawPrive.enabled, base.prive.enabled),
      showInNav: asBoolean(rawPrive.showInNav, base.prive.showInNav),
      status: priveStatus,
      name: asString(rawPrive.name, base.prive.name).trim() || base.prive.name,
      navLabel:
        asString(rawPrive.navLabel, base.prive.navLabel).trim() ||
        base.prive.navLabel,
      eyebrow: asString(rawPrive.eyebrow, base.prive.eyebrow),
      tagline: asString(rawPrive.tagline, base.prive.tagline),
      launchDate: asString(rawPrive.launchDate, base.prive.launchDate),
      trailerEnabled: asBoolean(
        rawPrive.trailerEnabled,
        base.prive.trailerEnabled
      ),
      glimpseMode,
      backgroundImage: asString(
        rawPrive.backgroundImage,
        base.prive.backgroundImage
      ),
      palette: {
        bg: asString(rawPalette.bg, base.prive.palette.bg),
        surface: asString(rawPalette.surface, base.prive.palette.surface),
        ink: asString(rawPalette.ink, base.prive.palette.ink),
        muted: asString(rawPalette.muted, base.prive.palette.muted),
        accent: asString(rawPalette.accent, base.prive.palette.accent),
        accentForeground: asString(
          rawPalette.accentForeground,
          base.prive.palette.accentForeground
        ),
        border: asString(rawPalette.border, base.prive.palette.border),
        displayFont,
      },
    },
  };
}

const VALID_HOME_SECTION_TYPES: readonly HomeSectionType[] = [
  "hero",
  "drops",
  "core",
  "atelier",
  "waitlist",
  "community_diptych",
  "offer_game",
  "editorial_banner",
  "fabric_manifesto",
  "lookbook_marquee",
  "campaign_film",
  "manifesto_ticker",
  "founder_quote",
  "membership_perks",
  "drops_coming_soon",
  "core_spotlight_grid",
  "archive_preview",
  "split_campaign_feature",
  "social_proof_press",
  "edition_vault_ticker",
  "kinetic_runway_deck",
  "atelier_dissection",
  "craft_before_after",
  "live_fabric_loom",
  "horizontal_lookbook_reel",
  "interactive_gsm_lab",
  "prive_spotlight_cinema",
];

const VALID_HOME_LAYOUT_PRESETS: readonly HomeLayoutPresetId[] = [
  "editorial_flagship",
  "kinetic_runway",
  "core_atelier",
  "prive_cinema",
];

export function applyHomeLayoutPreset(
  presetId: HomeLayoutPresetId,
  existingSections: HomeSectionItem[] = DEFAULT_HOME_SECTIONS
): HomeSectionItem[] {
  const preset =
    HOME_LAYOUT_PRESETS.find((p) => p.id === presetId) ?? HOME_LAYOUT_PRESETS[0];

  const byId = new Map<string, HomeSectionItem>();
  const orderedSource: HomeSectionItem[] = [];

  for (let i = 0; i < existingSections.length; i += 1) {
    const item = existingSections[i];
    if (!item || typeof item.id !== "string" || byId.has(item.id)) continue;
    const cloned: HomeSectionItem = { ...item };
    byId.set(cloned.id, cloned);
    orderedSource.push(cloned);
  }

  for (let i = 0; i < DEFAULT_HOME_SECTIONS.length; i += 1) {
    const def = DEFAULT_HOME_SECTIONS[i];
    if (!byId.has(def.id)) {
      const cloned: HomeSectionItem = { ...def };
      byId.set(cloned.id, cloned);
      orderedSource.push(cloned);
    }
  }

  const activeSet = new Set<string>(preset.activeSectionIds);
  const result: HomeSectionItem[] = [];

  for (let i = 0; i < preset.activeSectionIds.length; i += 1) {
    const id = preset.activeSectionIds[i];
    const match = byId.get(id);
    if (!match) continue;
    result.push({
      ...match,
      enabled: true,
      order: result.length,
    });
  }

  for (let i = 0; i < orderedSource.length; i += 1) {
    const item = orderedSource[i];
    if (activeSet.has(item.id)) continue;
    result.push({
      ...item,
      enabled: false,
      order: result.length,
    });
  }

  return result;
}

const VALID_PRODUCT_CARD_DESIGNS: readonly ProductCardDesign[] = [
  "gallery_frameless",
  "editorial_poster",
  "atelier_spec",
  "split_monolith",
  "floating_lookbook",
];

const VALID_CORE_LAYOUTS: readonly CorePageLayout[] = [
  "editorial_lookbook",
  "minimal_grid",
  "split_showcase",
];
const VALID_PRIVE_LAYOUTS: readonly PrivePageLayout[] = [
  "obsidian_salon",
  "atelier_lookbook",
  "minimal_gallery",
];
const VALID_DROPS_LAYOUTS: readonly DropsPageLayout[] = [
  "flagship_runway",
  "compact_catalog",
  "lookbook_split",
];
const VALID_ARCHIVE_LAYOUTS: readonly ArchivePageLayout[] = [
  "museum_grid",
  "editorial_timeline",
  "vault_index",
];
const VALID_ATELIER_LAYOUTS: readonly AtelierPageLayout[] = [
  "brand_manifesto",
  "minimal_studio",
  "fabric_dossier",
];
const VALID_VOTE_LAYOUTS: readonly VotePageLayout[] = [
  "ballot_grid",
  "editorial_list",
];
const VALID_SUBMIT_LAYOUTS: readonly SubmitPageLayout[] = [
  "split_studio",
  "focused_single",
];
const VALID_COMING_SOON_LAYOUTS: readonly ComingSoonPageLayout[] = [
  "cinematic_full",
  "minimal_typo",
  "split_editorial",
];

export function mergePageLayoutsConfig(
  raw: unknown,
  base: PageLayoutsConfig = DEFAULT_PAGE_LAYOUTS
): PageLayoutsConfig {
  const rec = isRecord(raw) ? raw : {};
  return {
    core: asEnum(rec.core, VALID_CORE_LAYOUTS, base.core),
    prive: asEnum(rec.prive, VALID_PRIVE_LAYOUTS, base.prive),
    drops: asEnum(rec.drops, VALID_DROPS_LAYOUTS, base.drops),
    archive: asEnum(rec.archive, VALID_ARCHIVE_LAYOUTS, base.archive),
    atelier: asEnum(rec.atelier, VALID_ATELIER_LAYOUTS, base.atelier),
    vote: asEnum(rec.vote, VALID_VOTE_LAYOUTS, base.vote),
    submit: asEnum(rec.submit, VALID_SUBMIT_LAYOUTS, base.submit),
    comingSoon: asEnum(
      rec.comingSoon,
      VALID_COMING_SOON_LAYOUTS,
      base.comingSoon
    ),
  };
}

export function mergeChatbotConfig(
  raw: unknown,
  base: ChatbotConfig = DEFAULT_CHATBOT_CONFIG
): ChatbotConfig {
  const rec = isRecord(raw) ? raw : {};
  const quickPrompts = Array.isArray(rec.quickPrompts)
    ? rec.quickPrompts
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .slice(0, 6)
    : [...base.quickPrompts];

  return {
    enabled: asBoolean(rec.enabled, base.enabled),
    assistantName:
      asString(rec.assistantName, base.assistantName).trim() ||
      base.assistantName,
    welcomeMessage:
      asString(rec.welcomeMessage, base.welcomeMessage).trim() ||
      base.welcomeMessage,
    supportEmail:
      asString(rec.supportEmail, base.supportEmail).trim() ||
      base.supportEmail,
    quickPrompts,
  };
}

export function isFutureLaunchDate(
  iso?: string | null,
  nowMs: number = Date.now()
): boolean {
  if (typeof iso !== "string") return false;
  const trimmed = iso.trim();
  if (!trimmed) return false;
  const parsed = Date.parse(trimmed);
  if (!Number.isFinite(parsed)) return false;
  return parsed > nowMs;
}

export function mergeSiteAccessConfig(
  raw: unknown,
  base: SiteAccessConfig = DEFAULT_SITE_ACCESS
): SiteAccessConfig {
  const rec = isRecord(raw) ? raw : {};
  const rawPages = isRecord(rec.pages) ? rec.pages : {};
  const pages = {} as Record<ManagedPageKey, ComingSoonGate>;

  for (let i = 0; i < MANAGED_PAGE_KEYS.length; i += 1) {
    const key = MANAGED_PAGE_KEYS[i];
    pages[key] = mergeComingSoonGate(rawPages[key], base.pages[key]);
  }

  const validFocus = ["core_first", "drops_first", "split"] as const;
  const homeFocus =
    typeof rec.homeFocus === "string" &&
    (validFocus as readonly string[]).includes(rec.homeFocus)
      ? (rec.homeFocus as SiteAccessConfig["homeFocus"])
      : base.homeFocus;

  const validDropsDisplay = [
    "hidden",
    "coming_soon_banner",
    "teaser_strip",
    "full_hero",
  ] as const;
  const homeDropsDisplay =
    typeof rec.homeDropsDisplay === "string" &&
    (validDropsDisplay as readonly string[]).includes(rec.homeDropsDisplay)
      ? (rec.homeDropsDisplay as SiteAccessConfig["homeDropsDisplay"])
      : base.homeDropsDisplay;

  const rawNavOrder = Array.isArray(rec.navOrder)
    ? rec.navOrder.filter(
        (item): item is ManagedPageKey =>
          typeof item === "string" &&
          (NAV_PAGE_KEYS as readonly string[]).includes(item)
      )
    : [...base.navOrder];

  const navOrder: ManagedPageKey[] = [];
  for (let i = 0; i < rawNavOrder.length; i += 1) {
    if (!navOrder.includes(rawNavOrder[i])) {
      navOrder.push(rawNavOrder[i]);
    }
  }

  // Ensure every nav page key is included once
  for (let i = 0; i < NAV_PAGE_KEYS.length; i += 1) {
    const key = NAV_PAGE_KEYS[i];
    if (!navOrder.includes(key)) {
      navOrder.push(key);
    }
  }

  let homeSections: HomeSectionItem[];
  if (Array.isArray(rec.homeSections)) {
    const seenIds = new Set<string>();
    const parsed: HomeSectionItem[] = [];
    for (let i = 0; i < rec.homeSections.length && parsed.length < 36; i += 1) {
      const item = rec.homeSections[i];
      if (!isRecord(item)) continue;
      if (
        typeof item.type !== "string" ||
        !(VALID_HOME_SECTION_TYPES as readonly string[]).includes(item.type)
      ) {
        continue;
      }
      const type = item.type as HomeSectionType;
      const rawId = typeof item.id === "string" ? item.id.trim() : "";
      const id = rawId || `section-${type}-${i + 1}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const catalogEntry = HOME_SECTION_CATALOG.find((c) => c.type === type);
      parsed.push({
        id,
        type,
        label: asString(item.label, catalogEntry?.defaultLabel ?? type),
        enabled: asBoolean(item.enabled, true),
        order: asNumber(item.order, parsed.length, 0, 999),
        ...(typeof item.customTitle === "string"
          ? { customTitle: item.customTitle }
          : {}),
        ...(typeof item.customSubtitle === "string"
          ? { customSubtitle: item.customSubtitle }
          : {}),
        ...(typeof item.customCtaLabel === "string"
          ? { customCtaLabel: item.customCtaLabel }
          : {}),
        ...(typeof item.customCtaHref === "string"
          ? { customCtaHref: item.customCtaHref }
          : {}),
      });
    }
    homeSections = parsed
      .sort((a, b) => a.order - b.order)
      .map((section, idx) => ({ ...section, order: idx }));
  } else {
    homeSections = base.homeSections.map((s, idx) => ({ ...s, order: idx }));
  }

  const productCardDesign = asEnum(
    rec.productCardDesign,
    VALID_PRODUCT_CARD_DESIGNS,
    base.productCardDesign
  );

  const activeHomeLayoutPreset = asEnum(
    rec.activeHomeLayoutPreset,
    VALID_HOME_LAYOUT_PRESETS,
    base.activeHomeLayoutPreset ?? "editorial_flagship"
  );

  return {
    siteWideComingSoon: asBoolean(
      rec.siteWideComingSoon,
      base.siteWideComingSoon
    ),
    siteGate: mergeComingSoonGate(rec.siteGate, base.siteGate),
    pages,
    homeFocus,
    homeDropsDisplay,
    navOrder,
    homeSections,
    productCardDesign,
    activeHomeLayoutPreset,
    pageLayouts: mergePageLayoutsConfig(rec.pageLayouts, base.pageLayouts),
  };
}

export function mergeCoreStoreConfig(
  raw: unknown,
  base: CoreStoreConfig = DEFAULT_CORE_STORE_CONFIG
): CoreStoreConfig {
  const rec = isRecord(raw) ? raw : {};
  const accessMode =
    rec.accessMode === "open" ||
    rec.accessMode === "community" ||
    rec.accessMode === "locked"
      ? rec.accessMode
      : base.accessMode;

  const palette: CoreColor[] = Array.isArray(rec.palette)
    ? rec.palette
        .filter(isRecord)
        .map((c, idx) => ({
          id: asString(c.id, `color-${idx + 1}`),
          name: asString(c.name, `Tone ${idx + 1}`),
          hex: asString(c.hex, "#161618"),
          borderHex:
            typeof c.borderHex === "string" ? c.borderHex : undefined,
          active: asBoolean(c.active, true),
          order: asNumber(c.order, idx, 0, 99),
        }))
        .sort((a, b) => a.order - b.order)
        .map((c, idx) => ({ ...c, order: idx }))
    : base.palette.map((c, idx) => ({ ...c, order: idx }));

  const collections: CoreCollection[] = Array.isArray(rec.collections)
    ? rec.collections
        .filter(isRecord)
        .map((col, idx): CoreCollection => ({
          id: asString(col.id, `col-${idx + 1}`),
          slug: asString(col.slug, `col-${idx + 1}`),
          title: asString(col.title, "CORE COLLECTION"),
          shortTagline: asString(col.shortTagline, ""),
          badge: typeof col.badge === "string" ? col.badge : undefined,
          coverImageUrl: asString(
            col.coverImageUrl,
            "/images/v12-core-hoodie-slate.jpg"
          ),
          categories: Array.isArray(col.categories)
            ? col.categories.filter((v): v is string => typeof v === "string")
            : ["Hoodie"],
          garmentIds: Array.isArray(col.garmentIds)
            ? col.garmentIds.filter((v): v is string => typeof v === "string")
            : undefined,
          featuredOnCoreHero: asBoolean(col.featuredOnCoreHero, true),
          status: col.status === "coming_soon" ? "coming_soon" : "live",
          themeOverride: isRecord(col.themeOverride)
            ? (col.themeOverride as Partial<ThemePalette>)
            : undefined,
          order: asNumber(col.order, idx, 0, 99),
        }))
        .sort((a, b) => a.order - b.order)
        .map((col, idx): CoreCollection => ({ ...col, order: idx }))
    : base.collections.map((c, idx): CoreCollection => ({ ...c, order: idx }));

  const hasExplicitCategories = Array.isArray(rec.categories);
  const categories = hasExplicitCategories
    ? Array.from(
        new Set(
          (rec.categories as unknown[])
            .filter((c): c is string => typeof c === "string")
            .map((c) => c.trim())
            .filter(Boolean)
        )
      )
    : [...base.categories];

  const garments: CoreGarment[] | undefined = Array.isArray(rec.garments)
    ? rec.garments.filter(isRecord).map((g, idx) => {
        const swatches: CoreSwatch[] = Array.isArray(g.swatches)
          ? g.swatches.filter(isRecord).map((s, sIdx) => ({
              id: asString(s.id, `swatch-${sIdx + 1}`),
              name: asString(s.name, `Color ${sIdx + 1}`),
              hex: asString(s.hex, "#161618"),
              borderHex:
                typeof s.borderHex === "string" ? s.borderHex : undefined,
              imageUrl: asString(
                s.imageUrl,
                "/images/v12-core-hoodie-slate.jpg"
              ),
              ...(typeof s.hasDedicatedPhoto === "boolean"
                ? { hasDedicatedPhoto: s.hasDedicatedPhoto }
                : {}),
            }))
          : [];
        return {
          _id: asString(g._id, `core-garment-${idx + 1}`),
          serialCode: asString(g.serialCode, `KX-CORE-0${idx + 1}`),
          title: asString(g.title, "CORE SILHOUETTE"),
          category: asString(g.category, "Hoodie"),
          priceInr: asNumber(g.priceInr, 3400, 1, 250000),
          gsmWeight: asString(g.gsmWeight, "460 GSM"),
          fabric: asString(g.fabric, "100% Combed Ring-Spun French Terry"),
          fit: asString(g.fit, "Structured Boxy Fit"),
          description: asString(g.description, ""),
          craftsmanship: Array.isArray(g.craftsmanship)
            ? g.craftsmanship.filter((v): v is string => typeof v === "string")
            : [],
          sizes:
            Array.isArray(g.sizes) && g.sizes.length > 0
              ? g.sizes.filter((v): v is string => typeof v === "string")
              : ["S", "M", "L", "XL"],
          productionDays: asNumber(g.productionDays, 5, 1, 90),
          defaultSwatchId: asString(
            g.defaultSwatchId,
            swatches[0]?.id ?? "washed-obsidian"
          ),
          swatches,
          inStock: asBoolean(g.inStock, true),
          ...(g.season === "summer" ||
          g.season === "winter" ||
          g.season === "forever"
            ? { season: g.season }
            : {}),
          ...(g.orderMode === "inherit" ||
          g.orderMode === "preorder" ||
          g.orderMode === "in_stock" ||
          g.orderMode === "sold_out"
            ? { orderMode: g.orderMode }
            : {}),
        };
      })
    : base.garments;

  const orderMode: CoreStoreConfig["orderMode"] =
    rec.orderMode === "preorder" || rec.orderMode === "in_stock"
      ? rec.orderMode
      : base.orderMode;

  return {
    enabled: asBoolean(rec.enabled, base.enabled),
    title: asString(rec.title, base.title),
    subtitle: asString(rec.subtitle, base.subtitle),
    accessMode,
    palette: palette.length > 0 ? palette : base.palette.map((c) => ({ ...c })),
    categories: hasExplicitCategories ? categories : [...base.categories],
    collections:
      collections.length > 0
        ? collections
        : base.collections.map((c) => ({ ...c })),
    ...(garments ? { garments } : {}),
    bundleDiscountInr: asNumber(
      rec.bundleDiscountInr,
      base.bundleDiscountInr,
      0,
      25000
    ),
    setBuilderEnabled: asBoolean(
      rec.setBuilderEnabled,
      base.setBuilderEnabled
    ),
    setBuilderTitle: asString(rec.setBuilderTitle, base.setBuilderTitle),
    setBuilderSubtitle: asString(
      rec.setBuilderSubtitle,
      base.setBuilderSubtitle
    ),
    gsmRangeLabel:
      asString(rec.gsmRangeLabel, base.gsmRangeLabel).trim() ||
      base.gsmRangeLabel,
    orderMode,
    preorderShipDate: asString(rec.preorderShipDate, base.preorderShipDate),
    preorderBadgeText:
      asString(rec.preorderBadgeText, base.preorderBadgeText).trim() ||
      base.preorderBadgeText,
    preorderBatchCap: asNumber(
      rec.preorderBatchCap,
      base.preorderBatchCap,
      1,
      100000
    ),
    preorderClaimedCount: asNumber(
      rec.preorderClaimedCount,
      base.preorderClaimedCount,
      0,
      100000
    ),
  };
}

const VALID_LAUNCH_PHASE_IDS: readonly LaunchPhaseId[] = [
  "phase_1_coming_soon",
  "phase_2_core_preorder",
  "phase_3_core_live",
  "phase_4_prive_glimpses",
  "phase_5_prive_live",
];

export function mergeLaunchSequenceConfig(
  raw: unknown,
  base: LaunchSequenceConfig = DEFAULT_LAUNCH_SEQUENCE
): LaunchSequenceConfig {
  const rec = isRecord(raw) ? raw : {};
  const activePhase: LaunchPhaseId =
    typeof rec.activePhase === "string" &&
    (VALID_LAUNCH_PHASE_IDS as readonly string[]).includes(rec.activePhase)
      ? (rec.activePhase as LaunchPhaseId)
      : base.activePhase;

  const rawPhases = Array.isArray(rec.phases) ? rec.phases.filter(isRecord) : [];
  const phases: LaunchPhaseEntry[] = base.phases.map((baseEntry) => {
    const match = rawPhases.find((p) => p.id === baseEntry.id);
    if (!match) return { ...baseEntry };
    return {
      id: baseEntry.id,
      label: asString(match.label, baseEntry.label).trim() || baseEntry.label,
      subtitle: asString(match.subtitle, baseEntry.subtitle),
      targetDate: asString(match.targetDate, baseEntry.targetDate),
      showCountdown: asBoolean(match.showCountdown, baseEntry.showCountdown),
      offerWheelEnabled: asBoolean(
        match.offerWheelEnabled,
        baseEntry.offerWheelEnabled
      ),
      notes: asString(match.notes, baseEntry.notes),
    };
  });

  return {
    activePhase,
    phases,
  };
}

export function mergePreviewAccessConfig(
  raw: unknown,
  base: PreviewAccessConfig = DEFAULT_PREVIEW_ACCESS
): PreviewAccessConfig {
  const rec = isRecord(raw) ? raw : {};
  const rawEmails = Array.isArray(rec.testerEmails)
    ? rec.testerEmails
    : base.testerEmails;
  const emailSet = new Set<string>();
  for (const entry of rawEmails) {
    if (typeof entry === "string") {
      const cleaned = entry.trim().toLowerCase();
      if (cleaned) emailSet.add(cleaned);
    }
  }
  return {
    enabled: asBoolean(rec.enabled, base.enabled),
    previewCode:
      asString(rec.previewCode, base.previewCode).trim() || base.previewCode,
    testerEmails: Array.from(emailSet),
  };
}

export function mergeEngagementConfig(
  raw: unknown,
  base: EngagementConfig = DEFAULT_ENGAGEMENT_CONFIG
): EngagementConfig {
  const rec = isRecord(raw) ? raw : {};
  const validGameTypes: OfferGameType[] = [
    "none",
    "vault_scratch",
    "color_spin",
    "mystery_tile",
  ];
  const gameType: OfferGameType =
    typeof rec.gameType === "string" &&
    validGameTypes.includes(rec.gameType as OfferGameType)
      ? (rec.gameType as OfferGameType)
      : base.gameType;

  const validDiscountTypes = [
    "flat_inr",
    "percent",
    "free_shipping",
    "early_access",
  ] as const;

  const rewards: OfferRewardTier[] = Array.isArray(rec.rewards)
    ? rec.rewards.filter(isRecord).map((r, idx) => ({
        id: asString(r.id, `reward-${idx + 1}`),
        label: asString(r.label, "LAUNCH PERK"),
        codePrefix: asString(r.codePrefix, "KXPERK"),
        discountType:
          typeof r.discountType === "string" &&
          (validDiscountTypes as readonly string[]).includes(r.discountType)
            ? (r.discountType as OfferRewardTier["discountType"])
            : "flat_inr",
        discountValue: asNumber(r.discountValue, 0, 0, 50000),
        weight: asNumber(r.weight, 10, 0, 1000),
        active: asBoolean(r.active, true),
      }))
    : base.rewards.map((r) => ({ ...r }));

  return {
    promoBannerEnabled: asBoolean(
      rec.promoBannerEnabled,
      base.promoBannerEnabled
    ),
    promoBannerText: asString(rec.promoBannerText, base.promoBannerText),
    promoCode: asString(rec.promoCode, base.promoCode ?? ""),
    gameEnabled: asBoolean(rec.gameEnabled, base.gameEnabled),
    gameType,
    gameTitle: asString(rec.gameTitle, base.gameTitle),
    gameSubtitle: asString(rec.gameSubtitle, base.gameSubtitle),
    requireEmailToPlay: asBoolean(
      rec.requireEmailToPlay,
      base.requireEmailToPlay
    ),
    onePlayPerEmail: asBoolean(rec.onePlayPerEmail, base.onePlayPerEmail),
    rewards: rewards.length > 0 ? rewards : base.rewards.map((r) => ({ ...r })),
  };
}

export function mergeCampaignStudioConfig(
  raw: unknown,
  base: CampaignStudioConfig = DEFAULT_CAMPAIGN_STUDIO_CONFIG
): CampaignStudioConfig {
  const rec = isRecord(raw) ? raw : {};
  const validCuts: CampaignCutId[] = [
    "knitx_manifesto",
    "core_launch",
    "drops_glimpse",
    "core_8_colors",
    "festive_campaign",
    "coming_soon_loop",
  ];
  const featuredCut: CampaignCutId =
    typeof rec.featuredCut === "string" &&
    validCuts.includes(rec.featuredCut as CampaignCutId)
      ? (rec.featuredCut as CampaignCutId)
      : base.featuredCut;

  return {
    featuredCut,
    embedTeaserOnHome: asBoolean(rec.embedTeaserOnHome, base.embedTeaserOnHome),
    embedLoopOnComingSoon: asBoolean(
      rec.embedLoopOnComingSoon,
      base.embedLoopOnComingSoon
    ),
    allowDropsClearPhotosInTeasers: asBoolean(
      rec.allowDropsClearPhotosInTeasers,
      base.allowDropsClearPhotosInTeasers
    ),
    customHeadlineOverride: asString(
      rec.customHeadlineOverride,
      base.customHeadlineOverride ?? ""
    ),
    customCtaLabel: asString(rec.customCtaLabel, base.customCtaLabel ?? ""),
    showAudioToggle: asBoolean(rec.showAudioToggle, base.showAudioToggle),
  };
}

export function mergeStorefrontConfigV2<
  T extends {
    brandName: string;
    accentColor: string;
    announcementEnabled: boolean;
    announcementText: string;
    heroEyebrow: string;
    heroTitleOverride: string;
    heroSubtitle: string;
    heroCtaPrimary: string;
    heroCtaSecondary: string;
    dropPhase: string;
    activeDropNumber: string;
    activeDropTitle: string;
    dropLaunchDate: string;
    coreEnabled: boolean;
    coreTitle: string;
    coreSubtitle: string;
    coreLaunchOffsetDays: number;
    coreLaunchDateOverride: string;
    coreAccessMode: string;
    masterAccessCode: string;
    coreAccessCode: string;
    gridColumns: 3 | 4;
    showVoteSection: boolean;
    showSubmitSection: boolean;
    showAtelierSection: boolean;
    footerTagline: string;
  } & StorefrontConfigV2Extension,
>(raw: unknown, base: T): T {
  if (!isRecord(raw)) {
    return { ...base };
  }

  const validDropPhases = ["waitlist", "live", "core_early", "sold_out"];
  const dropPhase =
    typeof raw.dropPhase === "string" &&
    validDropPhases.includes(raw.dropPhase)
      ? (raw.dropPhase as T["dropPhase"])
      : base.dropPhase;

  const validCoreModes = ["community", "open", "locked"];
  const coreAccessMode =
    typeof raw.coreAccessMode === "string" &&
    validCoreModes.includes(raw.coreAccessMode)
      ? (raw.coreAccessMode as T["coreAccessMode"])
      : base.coreAccessMode;

  const gridColumns: 3 | 4 =
    raw.gridColumns === 3 || raw.gridColumns === 4
      ? raw.gridColumns
      : base.gridColumns;

  const legacyAccent =
    asString(raw.accentColor, base.accentColor).trim() || base.accentColor;

  const theme = mergeThemeConfig(raw.theme, base.theme, legacyAccent);
  const resolvedPalette = resolveThemePalette(
    theme,
    mergeCoreStoreConfig(raw.coreStore, base.coreStore).collections
  );

  return {
    ...base,
    brandName:
      asString(raw.brandName, base.brandName).trim() || base.brandName,
    accentColor: resolvedPalette.accent || legacyAccent,
    announcementEnabled: asBoolean(
      raw.announcementEnabled,
      base.announcementEnabled
    ),
    announcementText: asString(raw.announcementText, base.announcementText),
    heroEyebrow: asString(raw.heroEyebrow, base.heroEyebrow),
    heroTitleOverride: asString(
      raw.heroTitleOverride,
      base.heroTitleOverride
    ),
    heroSubtitle: asString(raw.heroSubtitle, base.heroSubtitle),
    heroCtaPrimary: asString(raw.heroCtaPrimary, base.heroCtaPrimary),
    heroCtaSecondary: asString(raw.heroCtaSecondary, base.heroCtaSecondary),
    dropPhase,
    activeDropNumber: asString(raw.activeDropNumber, base.activeDropNumber),
    activeDropTitle: asString(raw.activeDropTitle, base.activeDropTitle),
    dropLaunchDate: asString(raw.dropLaunchDate, base.dropLaunchDate),
    coreEnabled: asBoolean(raw.coreEnabled, base.coreEnabled),
    coreTitle: asString(raw.coreTitle, base.coreTitle),
    coreSubtitle: asString(raw.coreSubtitle, base.coreSubtitle),
    coreLaunchOffsetDays: asNumber(
      raw.coreLaunchOffsetDays,
      base.coreLaunchOffsetDays,
      0,
      365
    ),
    coreLaunchDateOverride: asString(
      raw.coreLaunchDateOverride,
      base.coreLaunchDateOverride
    ),
    coreAccessMode,
    masterAccessCode:
      asString(raw.masterAccessCode, base.masterAccessCode).trim() ||
      base.masterAccessCode,
    coreAccessCode:
      asString(raw.coreAccessCode, base.coreAccessCode).trim() ||
      base.coreAccessCode,
    gridColumns,
    showVoteSection: asBoolean(raw.showVoteSection, base.showVoteSection),
    showSubmitSection: asBoolean(
      raw.showSubmitSection,
      base.showSubmitSection
    ),
    showAtelierSection: asBoolean(
      raw.showAtelierSection,
      base.showAtelierSection
    ),
    footerTagline: asString(raw.footerTagline, base.footerTagline),
    configVersion: 2,
    configUpdatedAt:
      typeof raw.configUpdatedAt === "number" &&
      Number.isFinite(raw.configUpdatedAt) &&
      raw.configUpdatedAt >= 0
        ? raw.configUpdatedAt
        : base.configUpdatedAt,
    theme,
    siteAccess: mergeSiteAccessConfig(raw.siteAccess, base.siteAccess),
    coreStore: mergeCoreStoreConfig(raw.coreStore, base.coreStore),
    engagement: mergeEngagementConfig(raw.engagement, base.engagement),
    campaignStudio: mergeCampaignStudioConfig(
      raw.campaignStudio,
      base.campaignStudio
    ),
    subBrands: mergeSubBrandsConfig(raw.subBrands, base.subBrands),
    launchSequence: mergeLaunchSequenceConfig(
      raw.launchSequence,
      base.launchSequence
    ),
    previewAccess: mergePreviewAccessConfig(
      raw.previewAccess,
      base.previewAccess
    ),
    chatbot: mergeChatbotConfig(raw.chatbot, base.chatbot),
  };
}

export function applyCleanDefaultExperience<
  T extends StorefrontConfigV2Extension & {
    accentColor: string;
    announcementEnabled: boolean;
  },
>(config: T): T {
  const savedPresets = Array.isArray(config.theme?.savedPresets)
    ? config.theme.savedPresets.map((p) => ({
        ...p,
        palette: { ...p.palette },
      }))
    : [];
  const nextTheme: ThemeConfig = {
    ...DEFAULT_THEME_CONFIG,
    customPalette: { ...DEFAULT_THEME_CONFIG.customPalette },
    savedPresets,
  };
  const nextSections = applyHomeLayoutPreset(
    "editorial_flagship",
    config.siteAccess?.homeSections || DEFAULT_HOME_SECTIONS
  );
  return {
    ...config,
    accentColor: DEFAULT_THEME_CONFIG.customPalette.accent,
    announcementEnabled: false,
    theme: nextTheme,
    siteAccess: {
      ...config.siteAccess,
      activeHomeLayoutPreset: "editorial_flagship",
      homeSections: nextSections,
      productCardDesign: "gallery_frameless",
      pageLayouts: { ...DEFAULT_PAGE_LAYOUTS },
    },
  };
}

export function applyLaunchPhasePreset<
  T extends StorefrontConfigV2Extension & {
    coreEnabled?: boolean;
  },
>(config: T, phaseId: LaunchPhaseId): T {
  const phaseMeta = config.launchSequence.phases.find((p) => p.id === phaseId);
  const targetDate = phaseMeta?.targetDate || "";
  const datedLaunch =
    Boolean(phaseMeta?.showCountdown) && isFutureLaunchDate(targetDate);
  const nextLaunchSequence: LaunchSequenceConfig = {
    ...config.launchSequence,
    activePhase: phaseId,
  };

  if (phaseId === "phase_1_coming_soon") {
    const offerOn = phaseMeta?.offerWheelEnabled ?? true;
    return {
      ...config,
      launchSequence: nextLaunchSequence,
      siteAccess: {
        ...config.siteAccess,
        siteWideComingSoon: true,
        siteGate: {
          ...config.siteAccess.siteGate,
          status: datedLaunch ? "coming_soon_dated" : "coming_soon_undated",
          launchDate: targetDate || config.siteAccess.siteGate.launchDate,
          showOfferWidget: offerOn,
        },
      },
      engagement: {
        ...config.engagement,
        gameEnabled: offerOn,
      },
    };
  }

  if (phaseId === "phase_2_core_preorder") {
    return {
      ...config,
      ...(typeof config.coreEnabled === "boolean" ? { coreEnabled: true } : {}),
      launchSequence: nextLaunchSequence,
      siteAccess: {
        ...config.siteAccess,
        siteWideComingSoon: false,
        pages: {
          ...config.siteAccess.pages,
          core: { ...config.siteAccess.pages.core, status: "live" },
          prive: {
            ...config.siteAccess.pages.prive,
            status: "coming_soon_undated",
          },
        },
      },
      coreStore: {
        ...config.coreStore,
        enabled: true,
        orderMode: "preorder",
        preorderShipDate: targetDate || config.coreStore.preorderShipDate,
      },
      subBrands: {
        ...config.subBrands,
        core: { ...config.subBrands.core, enabled: true },
        prive: {
          ...config.subBrands.prive,
          enabled: true,
          status: "coming_soon_undated",
          glimpseMode: "sealed",
        },
      },
    };
  }

  if (phaseId === "phase_3_core_live") {
    return {
      ...config,
      ...(typeof config.coreEnabled === "boolean" ? { coreEnabled: true } : {}),
      launchSequence: nextLaunchSequence,
      siteAccess: {
        ...config.siteAccess,
        siteWideComingSoon: false,
        pages: {
          ...config.siteAccess.pages,
          core: { ...config.siteAccess.pages.core, status: "live" },
          prive: {
            ...config.siteAccess.pages.prive,
            status: "coming_soon_undated",
          },
        },
      },
      coreStore: {
        ...config.coreStore,
        enabled: true,
        orderMode: "in_stock",
      },
      subBrands: {
        ...config.subBrands,
        core: { ...config.subBrands.core, enabled: true },
        prive: {
          ...config.subBrands.prive,
          enabled: true,
          status: "coming_soon_undated",
          glimpseMode: "sealed",
        },
      },
    };
  }

  if (phaseId === "phase_4_prive_glimpses") {
    const priveStatus: GateStatus = datedLaunch
      ? "coming_soon_dated"
      : "coming_soon_undated";
    const resolvedDate = targetDate || config.subBrands.prive.launchDate;
    return {
      ...config,
      ...(typeof config.coreEnabled === "boolean" ? { coreEnabled: true } : {}),
      launchSequence: nextLaunchSequence,
      siteAccess: {
        ...config.siteAccess,
        siteWideComingSoon: false,
        pages: {
          ...config.siteAccess.pages,
          core: { ...config.siteAccess.pages.core, status: "live" },
          prive: {
            ...config.siteAccess.pages.prive,
            status: priveStatus,
            launchDate: resolvedDate,
          },
        },
      },
      coreStore: {
        ...config.coreStore,
        enabled: true,
      },
      subBrands: {
        ...config.subBrands,
        core: { ...config.subBrands.core, enabled: true },
        prive: {
          ...config.subBrands.prive,
          enabled: true,
          status: priveStatus,
          launchDate: resolvedDate,
          glimpseMode: "handmade_glimpses",
        },
      },
    };
  }

  // phase_5_prive_live
  return {
    ...config,
    ...(typeof config.coreEnabled === "boolean" ? { coreEnabled: true } : {}),
    launchSequence: nextLaunchSequence,
    siteAccess: {
      ...config.siteAccess,
      siteWideComingSoon: false,
      pages: {
        ...config.siteAccess.pages,
        core: { ...config.siteAccess.pages.core, status: "live" },
        prive: { ...config.siteAccess.pages.prive, status: "live" },
        drops: { ...config.siteAccess.pages.drops, status: "live", navBadge: "" },
        archive: {
          ...config.siteAccess.pages.archive,
          status: "live",
          navBadge: "",
        },
        vote: { ...config.siteAccess.pages.vote, status: "live", navBadge: "" },
        submit: {
          ...config.siteAccess.pages.submit,
          status: "live",
          navBadge: "",
        },
      },
    },
    coreStore: {
      ...config.coreStore,
      enabled: true,
    },
    subBrands: {
      ...config.subBrands,
      core: { ...config.subBrands.core, enabled: true },
      prive: {
        ...config.subBrands.prive,
        enabled: true,
        status: "live",
        glimpseMode: "live",
      },
    },
  };
}

export function hasFounderPreviewAccess(
  previewAccess: PreviewAccessConfig | undefined,
  queryCode?: string | null,
  sessionCode?: string | null,
  userEmail?: string | null
): boolean {
  if (!previewAccess || previewAccess.enabled === false) {
    return false;
  }
  const expected = (previewAccess.previewCode || "").trim().toUpperCase();
  if (expected.length > 0) {
    if ((queryCode || "").trim().toUpperCase() === expected) return true;
    if ((sessionCode || "").trim().toUpperCase() === expected) return true;
  }
  const normalizedEmail = (userEmail || "").trim().toLowerCase();
  if (
    normalizedEmail &&
    Array.isArray(previewAccess.testerEmails) &&
    previewAccess.testerEmails.some(
      (e) => e.trim().toLowerCase() === normalizedEmail
    )
  ) {
    return true;
  }
  return false;
}

export function resolveGarmentOrderMode(
  garment: CoreGarment,
  coreStore: CoreStoreConfig
): "preorder" | "in_stock" | "sold_out" {
  if (!garment.inStock || garment.orderMode === "sold_out") {
    return "sold_out";
  }
  if (garment.orderMode === "preorder" || garment.orderMode === "in_stock") {
    return garment.orderMode;
  }
  return coreStore.orderMode === "preorder" ? "preorder" : "in_stock";
}

export type StorefrontConfigSource = "studio" | "disk" | "memory" | "default";

export interface StorefrontConfigCandidate<
  T extends { configUpdatedAt?: number },
> {
  config: T;
  source: StorefrontConfigSource;
}

export function pickNewestStorefrontConfig<
  T extends { configUpdatedAt?: number },
>(
  ...candidates: Array<StorefrontConfigCandidate<T> | null | undefined>
): StorefrontConfigCandidate<T> {
  let best: StorefrontConfigCandidate<T> | null = null;
  for (const cand of candidates) {
    if (!cand) continue;
    if (!best) {
      best = cand;
      continue;
    }
    const candTs =
      typeof cand.config.configUpdatedAt === "number" &&
      Number.isFinite(cand.config.configUpdatedAt)
        ? cand.config.configUpdatedAt
        : 0;
    const bestTs =
      typeof best.config.configUpdatedAt === "number" &&
      Number.isFinite(best.config.configUpdatedAt)
        ? best.config.configUpdatedAt
        : 0;

    if (candTs > bestTs) {
      best = cand;
    } else if (
      candTs === bestTs &&
      best.source === "default" &&
      cand.source !== "default"
    ) {
      best = cand;
    }
  }
  if (!best) {
    throw new Error(
      "pickNewestStorefrontConfig requires at least one candidate."
    );
  }
  return best;
}

export function reorderOrderedItems<T extends { id: string; order: number }>(
  items: readonly T[],
  id: string,
  direction: -1 | 1
): T[] {
  const copy = items.map((item) => ({ ...item }));
  const idx = copy.findIndex((item) => item.id === id);
  if (idx === -1) {
    return copy.map((item, index) => ({ ...item, order: index }));
  }

  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= copy.length) {
    return copy.map((item, index) => ({ ...item, order: index }));
  }

  const current = copy[idx];
  copy[idx] = copy[targetIdx];
  copy[targetIdx] = current;

  return copy.map((item, index) => ({
    ...item,
    order: index,
  }));
}

export function sortLeadsDeterministic<
  T extends Pick<LeadRecord, "_id" | "createdAt">,
>(leads: readonly T[]): T[] {
  return [...leads].sort((a, b) => {
    const aMs = Date.parse(a.createdAt || "");
    const bMs = Date.parse(b.createdAt || "");
    if (Number.isFinite(aMs) && Number.isFinite(bMs) && bMs !== aMs) {
      return bMs - aMs;
    }
    const strCmp = (b.createdAt || "").localeCompare(a.createdAt || "");
    if (strCmp !== 0) return strCmp;
    return (a._id || "").localeCompare(b._id || "");
  });
}

function escapeCsvCell(value: unknown): string {
  const raw = typeof value === "string" ? value : value == null ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildLeadsCsv(leads: readonly LeadRecord[]): string {
  const headers = [
    "_id",
    "email",
    "name",
    "source",
    "pageKey",
    "rewardCode",
    "createdAt",
  ] as const;

  const sorted = sortLeadsDeterministic(leads);
  const rows: string[] = [headers.join(",")];

  for (let i = 0; i < sorted.length; i += 1) {
    const lead = sorted[i];
    rows.push(
      [
        escapeCsvCell(lead._id),
        escapeCsvCell(lead.email),
        escapeCsvCell(lead.name ?? ""),
        escapeCsvCell(lead.source),
        escapeCsvCell(lead.pageKey ?? ""),
        escapeCsvCell(lead.rewardCode ?? ""),
        escapeCsvCell(lead.createdAt),
      ].join(",")
    );
  }

  return rows.join("\r\n");
}

export type CommunityActionType =
  | "admit_prive"
  | "review_inactive_member"
  | "reengage_browser"
  | "invite_core_buyer";

export interface CommunityCustomerSnapshot {
  key: string;
  visitorId: string;
  email?: string;
  name?: string;
  loginCount: number;
  lastLoginAt?: string;
  totalViews: number;
  totalDurationSec: number;
  lastActiveAt: string;
  orderCount: number;
  totalSpentInr: number;
  coreOrderCount: number;
  dropOrderCount: number;
  priveStatus: "none" | "applied" | "member";
  pageBreakdown: Record<string, { views: number; durationSec: number }>;
}

export interface CommunitySuggestion {
  id: string;
  customerKey: string;
  email?: string;
  name?: string;
  actionType: CommunityActionType;
  priority: "high" | "medium" | "low";
  headline: string;
  reason: string;
  suggestedEmailSubject: string;
  suggestedEmailBody: string;
  metricsSummary: string;
}

export function buildCommunityActionSuggestions(
  customers: readonly CommunityCustomerSnapshot[],
  nowMs: number = Date.now()
): CommunitySuggestion[] {
  const suggestions: CommunitySuggestion[] = [];
  const priorityOrder: Record<CommunitySuggestion["priority"], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  for (let i = 0; i < customers.length; i += 1) {
    const c = customers[i];
    const displayName = c.name?.trim() || c.email || c.visitorId;
    const lastMs = Date.parse(c.lastActiveAt || "");
    const inactiveDays = Number.isFinite(lastMs)
      ? Math.max(0, (nowMs - lastMs) / 86_400_000)
      : 0;
    const metricsSummary = `${c.totalViews} views · ${c.loginCount} logins · ${Math.round(c.totalDurationSec)}s · ${c.orderCount} orders (₹${c.totalSpentInr})`;

    if (
      c.priveStatus === "applied" &&
      (c.totalDurationSec >= 90 ||
        c.loginCount >= 2 ||
        c.totalViews >= 4 ||
        c.orderCount >= 1)
    ) {
      suggestions.push({
        id: `sug-admit-${c.key}`,
        customerKey: c.key,
        ...(c.email ? { email: c.email } : {}),
        ...(c.name ? { name: c.name } : {}),
        actionType: "admit_prive",
        priority: "high",
        headline: `Admit ${displayName} to KNITX Privé`,
        reason: `Applied for KNITX Privé and showed strong engagement (${metricsSummary}). Manual review — never auto-admitted or auto-removed.`,
        suggestedEmailSubject: "Welcome to KNITX Privé — Your Salon Pass Is Ready",
        suggestedEmailBody: `Hi ${c.name?.trim() || "there"},\n\nThank you for applying to the KNITX Privé community. Based on your interest in our upcoming handmade pieces, we are pleased to welcome you to the next Privé Salon preview.\n\nReply directly if you would like first notice on upcoming small-batch and 1-of-1 releases.\n\n— KNITX Atelier`,
        metricsSummary,
      });
    } else if (c.coreOrderCount >= 1 && c.priveStatus !== "member") {
      suggestions.push({
        id: `sug-core-${c.key}`,
        customerKey: c.key,
        ...(c.email ? { email: c.email } : {}),
        ...(c.name ? { name: c.name } : {}),
        actionType: "invite_core_buyer",
        priority: "high",
        headline: `Invite Core supporter ${displayName} to KNITX Privé`,
        reason: `Supported KNITX Core with ${c.coreOrderCount} order(s) (₹${c.totalSpentInr}) and is not yet a Privé member. Manual review.`,
        suggestedEmailSubject: "An Early Invitation to KNITX Privé — From Our Core Community",
        suggestedEmailBody: `Hi ${c.name?.trim() || "there"},\n\nThank you for wearing KNITX Core. As an early Core supporter, we would love to extend a priority invitation into KNITX Privé before public salon doors open.\n\n— KNITX Atelier`,
        metricsSummary,
      });
    } else if (
      c.priveStatus === "member" &&
      c.orderCount === 0 &&
      (c.totalDurationSec < 30 || inactiveDays >= 14)
    ) {
      suggestions.push({
        id: `sug-review-${c.key}`,
        customerKey: c.key,
        ...(c.email ? { email: c.email } : {}),
        ...(c.name ? { name: c.name } : {}),
        actionType: "review_inactive_member",
        priority: "medium",
        headline: `Review low-activity Privé member ${displayName}`,
        reason: `Privé member with 0 orders and ${c.totalDurationSec < 30 ? `under 30s total time` : `${Math.floor(inactiveDays)}d inactivity`}. Manual review — never auto-removed.`,
        suggestedEmailSubject: "Checking In From KNITX Privé — Upcoming Handmade Pieces",
        suggestedEmailBody: `Hi ${c.name?.trim() || "there"},\n\nWe noticed you have not explored the latest handmade Privé drops yet. Let us know if you would like to keep your Privé Salon spot or share what silhouettes you are looking for.\n\n— KNITX Atelier`,
        metricsSummary,
      });
    } else if (
      c.orderCount === 0 &&
      (c.totalViews >= 3 || c.totalDurationSec >= 60)
    ) {
      suggestions.push({
        id: `sug-reengage-${c.key}`,
        customerKey: c.key,
        ...(c.email ? { email: c.email } : {}),
        ...(c.name ? { name: c.name } : {}),
        actionType: "reengage_browser",
        priority: "low",
        headline: `Follow up with engaged visitor ${displayName}`,
        reason: `Browsed ${c.totalViews} pages (${Math.round(c.totalDurationSec)}s) without placing an order yet. Manual follow-up recommended.`,
        suggestedEmailSubject: "Your KNITX Core & Pre-Order Sizing Guide",
        suggestedEmailBody: `Hi ${c.name?.trim() || "there"},\n\nThanks for exploring KNITX. If you have questions on fabric weights, sizing, or upcoming Core pre-order batches, reply directly and our studio team will help.\n\n— KNITX Atelier`,
        metricsSummary,
      });
    }
  }

  return suggestions.sort((a, b) => {
    const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (pDiff !== 0) return pDiff;
    return a.customerKey.localeCompare(b.customerKey);
  });
}

export function buildSuggestionsCsv(
  suggestions: readonly CommunitySuggestion[]
): string {
  const headers = [
    "id",
    "actionType",
    "priority",
    "customerKey",
    "name",
    "email",
    "headline",
    "reason",
    "metricsSummary",
    "suggestedEmailSubject",
    "suggestedEmailBody",
  ] as const;

  const rows: string[] = [headers.join(",")];
  for (let i = 0; i < suggestions.length; i += 1) {
    const s = suggestions[i];
    rows.push(
      [
        escapeCsvCell(s.id),
        escapeCsvCell(s.actionType),
        escapeCsvCell(s.priority),
        escapeCsvCell(s.customerKey),
        escapeCsvCell(s.name ?? ""),
        escapeCsvCell(s.email ?? ""),
        escapeCsvCell(s.headline),
        escapeCsvCell(s.reason),
        escapeCsvCell(s.metricsSummary),
        escapeCsvCell(s.suggestedEmailSubject),
        escapeCsvCell(s.suggestedEmailBody),
      ].join(",")
    );
  }

  return rows.join("\r\n");
}

export interface BundleLineItem {
  title?: string;
  category?: string;
  priceInr: number;
  quantity: number;
}

export function isCoreTopItem(item: {
  title?: string;
  category?: string;
}): boolean {
  const combined = `${item.category ?? ""} ${item.title ?? ""}`.toLowerCase();
  if (/\b(jogger|joggers|trouser|trousers)\b/.test(combined)) {
    return false;
  }
  return /\b(hoodie|sweatshirt|crewneck|zip)\b/.test(combined);
}

export function isCoreBottomItem(item: {
  title?: string;
  category?: string;
}): boolean {
  const combined = `${item.category ?? ""} ${item.title ?? ""}`.toLowerCase();
  return /\b(jogger|joggers|trouser|trousers)\b/.test(combined);
}

export function calculateBundleDiscount(
  items: readonly BundleLineItem[],
  bundleDiscountInr: number
): number {
  const discountSetting =
    typeof bundleDiscountInr === "number" && Number.isFinite(bundleDiscountInr)
      ? Math.max(0, Math.round(bundleDiscountInr))
      : 0;
  if (discountSetting <= 0 || !Array.isArray(items) || items.length === 0) {
    return 0;
  }

  let hasTop = false;
  let hasBottom = false;
  let subtotal = 0;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
    const price = Number.isFinite(item.priceInr)
      ? Math.max(0, item.priceInr)
      : 0;
    if (qty <= 0 || price <= 0) continue;
    subtotal += price * qty;
    if (isCoreTopItem(item)) hasTop = true;
    if (isCoreBottomItem(item)) hasBottom = true;
  }

  if (!hasTop || !hasBottom || subtotal <= 0) {
    return 0;
  }

  return Math.min(subtotal, discountSetting);
}

export function pickWeightedOfferReward(
  rewards: readonly OfferRewardTier[],
  randomRoll?: number
): OfferRewardTier | null {
  const eligible = rewards.filter((r) => r.active && r.weight > 0);
  if (eligible.length === 0) {
    const firstActive = rewards.find((r) => r.active);
    return firstActive ? { ...firstActive } : null;
  }

  const totalWeight = eligible.reduce((sum, r) => sum + r.weight, 0);
  const clampedRoll =
    typeof randomRoll === "number" && Number.isFinite(randomRoll)
      ? Math.min(0.999999, Math.max(0, randomRoll))
      : Math.random();
  let cursor = clampedRoll * totalWeight;

  for (let i = 0; i < eligible.length; i += 1) {
    cursor -= eligible[i].weight;
    if (cursor <= 0) {
      return { ...eligible[i] };
    }
  }

  return { ...eligible[eligible.length - 1] };
}

export interface MatchedOfferCode {
  code: string;
  label: string;
  discountType: OfferRewardTier["discountType"];
  discountValue: number;
}

export function matchOfferCode(
  rawCode: string,
  engagement: EngagementConfig,
  issuedCode?: { code: string; reward: OfferRewardTier } | null
): MatchedOfferCode | null {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;

  if (issuedCode && issuedCode.code.trim().toUpperCase() === normalized) {
    return {
      code: normalized,
      label: issuedCode.reward.label,
      discountType: issuedCode.reward.discountType,
      discountValue: issuedCode.reward.discountValue,
    };
  }

  const activeRewards = engagement.rewards.filter((r) => r.active);

  const adminPromo = engagement.promoCode?.trim().toUpperCase();
  if (adminPromo && normalized === adminPromo) {
    const matchingTier = activeRewards.find((r) => {
      const prefix = r.codePrefix.trim().toUpperCase();
      return prefix.length > 0 && normalized.startsWith(prefix);
    });
    if (matchingTier) {
      return {
        code: normalized,
        label: matchingTier.label,
        discountType: matchingTier.discountType,
        discountValue: matchingTier.discountValue,
      };
    }
    return {
      code: normalized,
      label: engagement.promoBannerText || "LAUNCH PROMO",
      discountType: "flat_inr",
      discountValue: 500,
    };
  }

  for (let i = 0; i < activeRewards.length; i += 1) {
    const tier = activeRewards[i];
    const prefix = tier.codePrefix.trim().toUpperCase();
    if (!prefix) continue;
    if (normalized === prefix || normalized.startsWith(`${prefix}-`)) {
      return {
        code: normalized,
        label: tier.label,
        discountType: tier.discountType,
        discountValue: tier.discountValue,
      };
    }
  }

  return null;
}

export function calculatePromoDiscount(
  amountAfterBundleInr: number,
  discountType: OfferRewardTier["discountType"],
  discountValue: number
): number {
  const base = Math.max(0, Math.round(amountAfterBundleInr));
  if (base <= 0) return 0;

  if (discountType === "flat_inr") {
    return Math.min(base, Math.max(0, Math.round(discountValue)));
  }
  if (discountType === "percent") {
    const pct = Math.min(100, Math.max(0, discountValue));
    return Math.min(base, Math.round((base * pct) / 100));
  }
  return 0;
}
