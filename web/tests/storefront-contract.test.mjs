import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const srcRoot = path.join(webRoot, "src");

function resolveTsFile(candidatePath) {
  const candidates = [
    candidatePath,
    `${candidatePath}.ts`,
    `${candidatePath}.tsx`,
    path.join(candidatePath, "index.ts"),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return pathToFileURL(file).href;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = path.join(srcRoot, specifier.slice(2));
      const resolved = resolveTsFile(target);
      if (resolved) {
        return { url: resolved, shortCircuit: true };
      }
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = path.resolve(parentDir, specifier);
      const resolved = resolveTsFile(target);
      if (resolved) {
        return { url: resolved, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const storefrontConfig = await import("../src/lib/storefront-config.ts");
const coreCatalog = await import("../src/lib/core-catalog.ts");
const flagshipMedia = await import("../src/lib/flagship-media.ts");
const trailerShaders = await import("../src/lib/trailer-shaders.ts");
const trailerEngine = await import("../src/lib/trailer-engine.ts");

const {
  DEFAULT_CHATBOT_CONFIG,
  DEFAULT_CORE_COLLECTIONS,
  DEFAULT_CORE_PALETTE,
  DEFAULT_CORE_STORE_CONFIG,
  DEFAULT_ENGAGEMENT_CONFIG,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_LAUNCH_SEQUENCE,
  DEFAULT_PAGE_LAYOUTS,
  DEFAULT_PREVIEW_ACCESS,
  DEFAULT_SITE_ACCESS,
  DEFAULT_SUB_BRANDS_CONFIG,
  DEFAULT_THEME_CONFIG,
  HOME_LAYOUT_PRESETS,
  HOME_SECTION_CATALOG,
  HOUSE_NAV_KEYS,
  MANAGED_PAGE_KEYS,
  NAV_PAGE_KEYS,
  PAGE_LAYOUT_CATALOG,
  PRIVE_PAGE_KEYS,
  PRODUCT_CARD_DESIGNS,
  THEME_PRESETS,
  applyCleanDefaultExperience,
  applyHomeLayoutPreset,
  applyLaunchPhasePreset,
  applyThemePreset,
  buildCommunityActionSuggestions,
  buildLeadsCsv,
  buildSuggestionsCsv,
  calculateBundleDiscount,
  calculatePromoDiscount,
  hasFounderPreviewAccess,
  isFutureLaunchDate,
  isPriveRouteKey,
  matchOfferCode,
  mergeStorefrontConfigV2,
  mergeSubBrandsConfig,
  parseThemePresetJson,
  pickNewestStorefrontConfig,
  pickWeightedOfferReward,
  reorderOrderedItems,
  resolveEffectiveGate,
  resolveGarmentOrderMode,
  resolveThemePalette,
  resolveThemeVisuals,
  serializeThemePresetJson,
  sortLeadsDeterministic,
} = storefrontConfig;

const { CORE_COLLECTION_GARMENTS, DEFAULT_STOREFRONT_CONFIG } = coreCatalog;
const { FLAGSHIP_MEDIA, buildFlagshipTimeline } = flagshipMedia;
const {
  TRAILER_FRAGMENT_SHADER,
  TRAILER_VERTEX_SHADER,
  WebGL2TrailerCompositor,
} = trailerShaders;
const {
  CAMPAIGN_CUTS,
  TRAILER_SFX_LIST,
  TrailerAudioEngine,
  getActiveAct,
  getCutDuration,
  getTrailerCanvasDimensions,
  previewSfx,
  renderTrailerFrame,
} = trailerEngine;

function createMockCanvasContext() {
  const calls = [];
  const noop = () => {};
  const grad = { addColorStop: noop };
  return {
    calls,
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    globalAlpha: 1,
    font: "12px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    shadowColor: "#000000",
    shadowBlur: 0,
    filter: "none",
    save: noop,
    restore: noop,
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    rect: noop,
    clip: noop,
    arc: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    fill: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    fillText(text) {
      calls.push({ type: "fillText", text: String(text) });
    },
    drawImage(img) {
      calls.push({ type: "drawImage", src: img?.src ?? "" });
    },
    measureText(text) {
      return { width: String(text).length * 10 };
    },
    createLinearGradient: () => grad,
    createPattern: () => null,
  };
}

test("Reload & corrupt JSON recovery preserves Config v2 defaults and settings", () => {
  for (const corruptInput of [null, undefined, "not-json", 42, [], { theme: "bad", coreStore: 123 }]) {
    const recovered = mergeStorefrontConfigV2(corruptInput, DEFAULT_STOREFRONT_CONFIG);
    assert.equal(recovered.configVersion, 2);
    assert.equal(recovered.engagement.gameEnabled, false);
    assert.equal(recovered.coreStore.bundleDiscountInr, 0);
    assert.equal(recovered.siteAccess.homeFocus, "split");
    assert.equal(recovered.siteAccess.homeDropsDisplay, "teaser_strip");
    assert.equal(recovered.coreStore.palette.length, 8);
    assert.deepEqual(
      recovered.siteAccess.navOrder,
      ["core", "prive", "drops", "archive", "vote", "submit", "atelier"]
    );
  }

  assert.equal(DEFAULT_SITE_ACCESS.pages.home.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.core.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.prive.status, "coming_soon_undated");
  assert.equal(DEFAULT_SITE_ACCESS.pages.submit.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.atelier.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.drops.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.archive.status, "live");
  assert.equal(DEFAULT_SITE_ACCESS.pages.vote.status, "live");

  const reorderedPalette = reorderOrderedItems(
    DEFAULT_CORE_PALETTE,
    "crimson-rust",
    -1
  );
  const customInput = {
    theme: {
      activePreset: "christmas",
      ambientEffect: "snow",
      ambientIntensity: "festive",
      seasonalBadgeText: "WINTER ATELIER",
    },
    siteAccess: {
      homeDropsDisplay: "teaser_strip",
      navOrder: ["drops", "core", "drops", "atelier"],
    },
    coreStore: {
      palette: reorderedPalette,
      bundleDiscountInr: 750,
    },
    engagement: {
      gameEnabled: false,
    },
  };

  const roundTripped = mergeStorefrontConfigV2(
    JSON.parse(JSON.stringify(customInput)),
    DEFAULT_STOREFRONT_CONFIG
  );

  assert.equal(roundTripped.theme.activePreset, "christmas");
  assert.equal(roundTripped.theme.ambientEffect, "snow");
  assert.equal(roundTripped.siteAccess.homeDropsDisplay, "teaser_strip");
  assert.deepEqual(
    roundTripped.siteAccess.navOrder,
    ["drops", "core", "atelier", "prive", "archive", "vote", "submit"]
  );
  assert.equal(roundTripped.coreStore.bundleDiscountInr, 750);
  assert.equal(roundTripped.engagement.gameEnabled, false);
  assert.equal(roundTripped.coreStore.palette[6].id, "crimson-rust");
  assert.equal(roundTripped.coreStore.palette[7].id, "midnight-navy");
  assert.deepEqual(
    roundTripped.coreStore.palette.map((c) => c.order),
    [0, 1, 2, 3, 4, 5, 6, 7]
  );

  const resolved = resolveThemePalette(
    roundTripped.theme,
    roundTripped.coreStore.collections
  );
  assert.equal(resolved.accent, "#B91C1C");
});

test("reorderOrderedItems swaps neighbors, handles boundaries, and stays immutable", () => {
  const initial = [
    { id: "a", order: 0 },
    { id: "b", order: 1 },
    { id: "c", order: 2 },
  ];

  // Boundary no-ops
  const topNoOp = reorderOrderedItems(initial, "a", -1);
  assert.deepEqual(topNoOp.map((x) => x.id), ["a", "b", "c"]);
  assert.deepEqual(topNoOp.map((x) => x.order), [0, 1, 2]);

  const bottomNoOp = reorderOrderedItems(initial, "c", 1);
  assert.deepEqual(bottomNoOp.map((x) => x.id), ["a", "b", "c"]);

  const missingNoOp = reorderOrderedItems(initial, "nonexistent", 1);
  assert.deepEqual(missingNoOp.map((x) => x.id), ["a", "b", "c"]);

  // Valid moves
  const movedDown = reorderOrderedItems(initial, "a", 1);
  assert.deepEqual(movedDown.map((x) => x.id), ["b", "a", "c"]);
  assert.deepEqual(movedDown.map((x) => x.order), [0, 1, 2]);

  const movedUp = reorderOrderedItems(movedDown, "c", -1);
  assert.deepEqual(movedUp.map((x) => x.id), ["b", "c", "a"]);
  assert.deepEqual(movedUp.map((x) => x.order), [0, 1, 2]);

  // Original untouched
  assert.deepEqual(initial.map((x) => x.id), ["a", "b", "c"]);
});

test("buildLeadsCsv sorts deterministically, quotes RFC-4180 chars, and neutralizes formula injection", () => {
  const leads = [
    {
      _id: "lead-b",
      email: "older@example.com",
      name: '=cmd|"/C calc"!A0',
      source: "site_gate",
      pageKey: "home",
      rewardCode: "+123",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
    {
      _id: "lead-a",
      email: "newer@example.com",
      name: 'Ada, "Founder"\nLine2',
      source: "page_drops",
      pageKey: "drops",
      rewardCode: "-MINUS",
      createdAt: "2026-12-02T10:00:00.000Z",
    },
    {
      _id: "lead-c",
      email: "tie1@example.com",
      name: "@SUM(A1)",
      source: "\tTAB",
      pageKey: "\rCR",
      rewardCode: "₹500 — café 🚀",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  ];

  const sorted = sortLeadsDeterministic(leads);
  assert.deepEqual(sorted.map((l) => l._id), ["lead-a", "lead-b", "lead-c"]);

  const csv = buildLeadsCsv(leads);
  const lines = csv.split("\r\n");
  assert.equal(
    lines[0],
    "_id,email,name,source,pageKey,rewardCode,createdAt"
  );

  // lead-a comes first (newest createdAt), with RFC-4180 quoting and '-' neutralized
  assert.ok(csv.includes('"Ada, ""Founder""\nLine2"'));
  assert.ok(csv.includes("'-MINUS"));

  // Dangerous formula prefixes neutralized
  assert.ok(csv.includes('"\'=cmd|""/C calc""!A0"'));
  assert.ok(csv.includes("'+123"));
  assert.ok(csv.includes("'@SUM(A1)"));
  assert.ok(csv.includes("'\tTAB"));
  assert.ok(csv.includes('"\'\rCR"'));
  assert.ok(csv.includes("₹500 — café 🚀"));
});

test("Empty inputs, bundle discounts, and weighted offer helpers behave safely", () => {
  assert.equal(matchOfferCode("", DEFAULT_ENGAGEMENT_CONFIG), null);
  assert.equal(matchOfferCode("   ", DEFAULT_ENGAGEMENT_CONFIG), null);

  const matched = matchOfferCode("kx250-abcd", DEFAULT_ENGAGEMENT_CONFIG);
  assert.ok(matched);
  assert.equal(matched.discountType, "flat_inr");
  assert.equal(matched.discountValue, 250);
  assert.equal(calculatePromoDiscount(2000, matched.discountType, matched.discountValue), 250);

  const setItems = [
    { title: "CORE 460GSM BOXY HOODIE", priceInr: 3400, quantity: 1 },
    { title: "CORE 400GSM HEAVYWEIGHT JOGGER", priceInr: 3250, quantity: 1 },
  ];
  assert.equal(calculateBundleDiscount(setItems, 500), 500);
  assert.equal(calculateBundleDiscount(setItems, 0), 0);
  assert.equal(calculateBundleDiscount([], 500), 0);
  assert.equal(
    calculateBundleDiscount(
      [{ title: "CORE 460GSM BOXY HOODIE", priceInr: 3400, quantity: 2 }],
      500
    ),
    0
  );

  const drawn = pickWeightedOfferReward(DEFAULT_ENGAGEMENT_CONFIG.rewards, 0.05);
  assert.ok(drawn);
  assert.equal(drawn.id, "perk-flat-250");

  const emptyGateConfig = mergeStorefrontConfigV2(
    {
      siteAccess: {
        pages: {
          drops: {
            status: "coming_soon_undated",
            launchDate: "",
            headline: "",
            subline: "",
          },
        },
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(emptyGateConfig.siteAccess.pages.drops.status, "coming_soon_undated");
  assert.equal(emptyGateConfig.siteAccess.pages.drops.launchDate, "");
  assert.equal(emptyGateConfig.siteAccess.pages.drops.headline, "");
});

test("Special characters, XSS payloads, Markdown, and Unicode survive Config v2 round-trip", () => {
  const payload =
    `<script>alert(1)</script> & " ' \` * _ # [link](https://example.com) , =cmd|'/C calc'!A0 +123 ₹500 — café 🚀`;

  const saved = mergeStorefrontConfigV2(
    {
      siteAccess: {
        pages: {
          drops: {
            headline: payload,
            subline: payload,
          },
        },
      },
      engagement: {
        promoBannerText: payload,
        rewards: [
          {
            id: "special-tier",
            label: payload,
            codePrefix: "KXTEST",
            discountType: "flat_inr",
            discountValue: 500,
            weight: 100,
            active: true,
          },
        ],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );

  const reloaded = mergeStorefrontConfigV2(
    JSON.parse(JSON.stringify(saved)),
    DEFAULT_STOREFRONT_CONFIG
  );

  assert.equal(reloaded.siteAccess.pages.drops.headline, payload);
  assert.equal(reloaded.siteAccess.pages.drops.subline, payload);
  assert.equal(reloaded.engagement.promoBannerText, payload);
  assert.equal(reloaded.engagement.rewards[0].label, payload);
});

test("Starter Core catalog covers Hoodies 460 GSM, Sweatshirts 440 GSM, and Joggers 400 GSM across all 8 starter colors", () => {
  const expectedColors = [
    "Washed Obsidian",
    "Chalk Bone",
    "Mineral Slate",
    "Warm Sand",
    "Deep Espresso",
    "Sage Stone",
    "Midnight Navy",
    "Crimson Rust",
  ];

  assert.deepEqual(
    DEFAULT_CORE_PALETTE.map((c) => c.name),
    expectedColors
  );

  const hoodie = CORE_COLLECTION_GARMENTS.find(
    (g) => g.category === "Hoodie" && g.gsmWeight === "460 GSM"
  );
  const sweatshirt = CORE_COLLECTION_GARMENTS.find(
    (g) => g.category === "Sweatshirt" && g.gsmWeight === "440 GSM"
  );
  const jogger = CORE_COLLECTION_GARMENTS.find(
    (g) => g.category === "Jogger" && g.gsmWeight === "400 GSM"
  );

  assert.ok(hoodie, "Expected 460 GSM Hoodie");
  assert.ok(sweatshirt, "Expected 440 GSM Sweatshirt");
  assert.ok(jogger, "Expected 400 GSM Jogger");

  for (const garment of [hoodie, sweatshirt, jogger]) {
    assert.deepEqual(
      garment.swatches.map((s) => s.name),
      expectedColors
    );
  }
});

test("v13 bespoke studio photography assets exist and wire cleanly across FLAGSHIP_MEDIA and Core catalog", () => {
  const v13Files = [
    "v13-core-hoodie-obsidian.jpg",
    "v13-core-sweatshirt-sand.jpg",
    "v13-core-jogger-set.jpg",
    "v13-core-8color-macro.jpg",
    "v13-core-navy-rust-duo.jpg",
    "v13-drops-shadow-runway.jpg",
  ];
  for (const filename of v13Files) {
    const absPath = path.join(webRoot, "public", "images", filename);
    assert.ok(fs.existsSync(absPath), `Missing image asset ${filename}`);
    assert.ok(fs.statSync(absPath).size > 100000, `Expected non-empty image ${filename}`);
  }

  assert.equal(FLAGSHIP_MEDIA.heroEditorialLight, "/images/hero-editorial-light.jpg");
  assert.equal(FLAGSHIP_MEDIA.coreHoodieObsidian, "/images/v13-core-hoodie-obsidian.jpg");
  assert.equal(FLAGSHIP_MEDIA.coreSweatshirtSand, "/images/v13-core-sweatshirt-sand.jpg");
  assert.equal(FLAGSHIP_MEDIA.coreJoggerSet, "/images/v13-core-jogger-set.jpg");
  assert.equal(FLAGSHIP_MEDIA.core8ColorMacro, "/images/v13-core-8color-macro.jpg");
  assert.equal(FLAGSHIP_MEDIA.coreNavyRustDuo, "/images/v13-core-navy-rust-duo.jpg");
  assert.equal(FLAGSHIP_MEDIA.dropsShadowRunway, "/images/v13-drops-shadow-runway.jpg");

  assert.equal(DEFAULT_CORE_COLLECTIONS[0].coverImageUrl, FLAGSHIP_MEDIA.coreHoodieObsidian);
  assert.equal(DEFAULT_CORE_COLLECTIONS[1].coverImageUrl, FLAGSHIP_MEDIA.coreSweatshirtSand);
  assert.equal(DEFAULT_CORE_COLLECTIONS[2].coverImageUrl, FLAGSHIP_MEDIA.coreJoggerSet);
  assert.equal(DEFAULT_CORE_COLLECTIONS[3].coverImageUrl, FLAGSHIP_MEDIA.coreNavyRustDuo);
});

test("Theme DNA presets (incl. Signature Gallery #E11D2E/#FFFFFF/#0A0A0A, diwali, monsoon_noir, desert_travertine, cyber_obsidian), resolveThemeVisuals, and JSON export/import", () => {
  assert.equal(THEME_PRESETS.signature.palette.bg, "#FFFFFF");
  assert.equal(THEME_PRESETS.signature.palette.surface, "#F4F4F5");
  assert.equal(THEME_PRESETS.signature.palette.ink, "#0A0A0A");
  assert.equal(THEME_PRESETS.signature.palette.muted, "#666666");
  assert.equal(THEME_PRESETS.signature.palette.accent, "#E11D2E");
  assert.equal(THEME_PRESETS.signature.palette.accentForeground, "#FFFFFF");
  assert.equal(THEME_PRESETS.signature.palette.border, "#E5E5E7");
  assert.equal(THEME_PRESETS.signature.gradientFrom, "#FFFFFF");
  assert.equal(THEME_PRESETS.signature.gradientTo, "#F4F4F5");
  assert.equal(DEFAULT_STOREFRONT_CONFIG.accentColor, "#E11D2E");
  assert.equal(DEFAULT_STOREFRONT_CONFIG.coreStore.bundleDiscountInr, 0);
  assert.equal(DEFAULT_SITE_ACCESS.homeFocus, "split");
  assert.equal(DEFAULT_SITE_ACCESS.homeDropsDisplay, "teaser_strip");
  assert.equal(
    DEFAULT_CORE_COLLECTIONS.some((c) => /SAVE\s*₹500/i.test(c.badge ?? "")),
    false
  );
  assert.equal(
    /SAVE\s*₹500/i.test(DEFAULT_ENGAGEMENT_CONFIG.promoBannerText),
    false
  );
  assert.equal(THEME_PRESETS.monsoon_noir.palette.accent, "#D4D4D8");
  assert.ok(THEME_PRESETS.diwali);
  assert.ok(THEME_PRESETS.desert_travertine);
  assert.ok(THEME_PRESETS.cyber_obsidian);
  assert.equal(THEME_PRESETS.diwali.defaultAmbient, "embers");
  assert.equal(THEME_PRESETS.monsoon_noir.defaultAmbient, "rain");

  const diwaliTheme = applyThemePreset(DEFAULT_THEME_CONFIG, "diwali");
  const diwaliVisuals = resolveThemeVisuals(diwaliTheme, []);
  assert.equal(diwaliVisuals.presetId, "diwali");
  assert.equal(diwaliVisuals.ambientEffect, "embers");
  assert.equal(diwaliVisuals.typographyMood, "editorial");
  assert.equal(diwaliVisuals.palette.accent, "#F59E0B");
  assert.ok(diwaliVisuals.cssFontDisplay.includes("Instrument Serif"));
  assert.equal(diwaliVisuals.cssRadius, "4px");
  assert.equal(diwaliVisuals.navbarStyle, "glass_float");

  const cyberTheme = applyThemePreset(DEFAULT_THEME_CONFIG, "cyber_obsidian");
  const cyberVisuals = resolveThemeVisuals(cyberTheme, []);
  assert.equal(cyberVisuals.palette.accent, "#C8F200");
  assert.equal(cyberVisuals.navbarStyle, "floating_pill");
  assert.equal(cyberVisuals.cardAspect, "square_1_1");
  assert.equal(cyberVisuals.cssCardAspect, "1 / 1");
  assert.equal(cyberVisuals.cssBorderWidth, "2px");
  assert.equal(cyberVisuals.particleSpeed, 1.3);

  const withSavedPreset = mergeStorefrontConfigV2(
    {
      theme: {
        activePreset: "desert_travertine",
        ambientIntensity: "medium",
        typographyMood: "editorial",
        surfaceTexture: "grain",
        cardStyle: "elevated_editorial",
        borderRadius: "pill",
        buttonStyle: "solid",
        heroTreatment: "cinematic_vignette",
        displayTracking: "wide",
        navbarStyle: "floating_pill",
        displayFont: "instrument_serif",
        bodyFont: "mono",
        headingCase: "normal",
        displayScale: "monumental",
        cardAspect: "tall_3_4",
        borderWidth: "bold",
        heroScrimOpacity: 62,
        textureOpacity: 44,
        particleSpeed: 1.65,
        particleOpacity: 0.9,
        motionStyle: "editorial_slow",
        announcementBg: "#1C1713",
        announcementInk: "#F4EFE6",
        gradientFrom: "#F4EFE6",
        gradientTo: "#E4D9C7",
        savedPresets: [
          {
            id: "saved-1",
            name: "Desert Travertine ₹500",
            palette: THEME_PRESETS.desert_travertine.palette,
            gradientFrom: "#F4EFE6",
            gradientTo: "#E4D9C7",
            typographyMood: "editorial",
            displayTracking: "wide",
            surfaceTexture: "grain",
            cardStyle: "elevated_editorial",
            borderRadius: "pill",
            buttonStyle: "solid",
            heroTreatment: "cinematic_vignette",
            ambientEffect: "none",
            ambientIntensity: "medium",
            navbarStyle: "floating_pill",
            displayFont: "instrument_serif",
            bodyFont: "mono",
            particleSpeed: 1.65,
            particleOpacity: 0.9,
            seasonalBadgeText: "TRAVERTINE",
            createdAt: "2026-12-02T00:00:00.000Z",
          },
        ],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );

  const reloaded = mergeStorefrontConfigV2(
    JSON.parse(JSON.stringify(withSavedPreset)),
    DEFAULT_STOREFRONT_CONFIG
  );

  assert.equal(reloaded.theme.activePreset, "desert_travertine");
  assert.equal(reloaded.theme.navbarStyle, "floating_pill");
  assert.equal(reloaded.theme.bodyFont, "mono");
  assert.equal(reloaded.theme.particleSpeed, 1.65);
  assert.equal(reloaded.theme.particleOpacity, 0.9);
  assert.equal(reloaded.theme.savedPresets.length, 1);
  assert.equal(reloaded.theme.savedPresets[0].name, "Desert Travertine ₹500");

  const visuals = resolveThemeVisuals(reloaded.theme, []);
  assert.equal(visuals.cssRadius, "24px");
  assert.equal(visuals.cssTrackingDisplay, "0.08em");
  assert.equal(visuals.cssDisplayScale, "1.14");
  assert.equal(visuals.cssCardAspect, "3 / 4");
  assert.equal(visuals.cssHeroScrim, "0.62");

  // 1-click JSON export/import preserves savedPresets
  const exportedJson = serializeThemePresetJson(reloaded.theme);
  const imported = parseThemePresetJson(exportedJson, reloaded.theme);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.theme.activePreset, "desert_travertine");
    assert.equal(imported.theme.savedPresets.length, 1);
  }
  assert.equal(parseThemePresetJson("", DEFAULT_THEME_CONFIG).ok, false);
  assert.equal(parseThemePresetJson("{bad", DEFAULT_THEME_CONFIG).ok, false);

  // Corrupt DNA / savedPresets fallback safely
  const recovered = mergeStorefrontConfigV2(
    {
      theme: {
        activePreset: "invalid_preset",
        ambientEffect: "tornado",
        ambientIntensity: "extreme",
        typographyMood: "comic",
        navbarStyle: "invalid",
        displayFont: "comic_sans",
        bodyFont: "invalid",
        headingCase: "invalid",
        displayScale: "huge",
        cardAspect: "wide",
        borderWidth: "thick",
        motionStyle: "warp",
        heroScrimOpacity: 999,
        particleSpeed: 99,
        particleOpacity: -5,
        savedPresets: ["corrupt", 123, null],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(recovered.theme.activePreset, "signature");
  assert.equal(recovered.theme.ambientEffect, "none");
  assert.equal(recovered.theme.navbarStyle, "solid_minimal");
  assert.equal(recovered.theme.heroScrimOpacity, 85);
  assert.equal(recovered.theme.particleSpeed, 2.2);
  assert.equal(recovered.theme.particleOpacity, 0.15);
  assert.equal(recovered.theme.savedPresets.length, 0);
});

test("Editorial trailer engine supports all 6 cuts, 4 background styles, 3 aspects, optical film grade, multi-SFX audio, and zero red/14-day copy", () => {
  assert.equal(DEFAULT_STOREFRONT_CONFIG.campaignStudio.featuredCut, "knitx_manifesto");
  assert.deepEqual(
    CAMPAIGN_CUTS.map((c) => c.id),
    [
      "knitx_manifesto",
      "core_launch",
      "drops_glimpse",
      "core_8_colors",
      "festive_campaign",
      "coming_soon_loop",
    ]
  );

  assert.equal(getCutDuration("knitx_manifesto"), 32.0);
  assert.equal(getCutDuration("core_launch"), 26.0);
  assert.equal(getCutDuration("drops_glimpse"), 16.0);
  assert.equal(getCutDuration("core_8_colors"), 14.0);
  assert.equal(getCutDuration("festive_campaign"), 16.0);
  assert.equal(getCutDuration("coming_soon_loop"), 10.0);

  assert.deepEqual(getTrailerCanvasDimensions("16:9"), { width: 1920, height: 1080 });
  assert.deepEqual(getTrailerCanvasDimensions("9:16"), { width: 1080, height: 1920 });
  assert.deepEqual(getTrailerCanvasDimensions("1:1"), { width: 1080, height: 1080 });

  assert.ok(TRAILER_VERTEX_SHADER.includes("#version 300 es"));
  assert.ok(TRAILER_FRAGMENT_SHADER.includes("uniform sampler2D u_frame"));
  assert.equal(TRAILER_FRAGMENT_SHADER.includes("clothHeight"), false);
  const compositor = new WebGL2TrailerCompositor();
  assert.equal(compositor.isWebGL2Supported(), false); // Graceful fallback in Node

  assert.equal(TRAILER_SFX_LIST.length, 12);
  assert.equal(typeof previewSfx, "function");
  const audio = new TrailerAudioEngine();
  assert.equal(typeof audio.setSoundProfile, "function");
  assert.equal(typeof audio.previewSfx, "function");
  for (const method of [
    "playSubDropBoom",
    "playLaserSlice",
    "playCameraShutter",
    "playTapeStop",
    "playGlitchZap",
    "playRiserWhoosh",
    "playBrassStab",
    "playGlassChime",
    "playFireworkPop",
    "playSnareClap",
    "playHiHatRoll",
    "playRadarPing",
  ]) {
    assert.equal(typeof audio[method], "function", `Expected audio.${method}`);
  }
  previewSfx("sub_boom", audio);
  audio.dispose();

  const mockImages = {
    heroCampaign: { src: "/images/v12-hero-flagship.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreHoodieSlate: { src: "/images/v12-core-hoodie-slate.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreHoodieObsidian: { src: "/images/v13-core-hoodie-obsidian.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreSweatshirtSand: { src: "/images/v13-core-sweatshirt-sand.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreJoggerSet: { src: "/images/v13-core-jogger-set.jpg", naturalWidth: 1200, naturalHeight: 800 },
    core8ColorMacro: { src: "/images/v13-core-8color-macro.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreNavyRustDuo: { src: "/images/v13-core-navy-rust-duo.jpg", naturalWidth: 1200, naturalHeight: 800 },
    dropsShadowRunway: { src: "/images/v13-drops-shadow-runway.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreColorwaysStack: { src: "/images/v12-core-colorways-stack.jpg", naturalWidth: 1200, naturalHeight: 800 },
    coreCampaignDuo: { src: "/images/v12-core-campaign-duo.jpg", naturalWidth: 1200, naturalHeight: 800 },
    dropBomberStudio: { src: "/images/v12-drop-bomber-studio.jpg", naturalWidth: 1200, naturalHeight: 800 },
    mysterySilhouette: { src: "/images/look-mystery-veil.jpg", naturalWidth: 1200, naturalHeight: 800 },
    atelierSunlit: { src: "/images/v12-atelier-sunlit.jpg", naturalWidth: 1200, naturalHeight: 800 },
  };

  for (const cut of CAMPAIGN_CUTS) {
    for (const aspect of ["16:9", "9:16", "1:1"]) {
      const dims = getTrailerCanvasDimensions(aspect);
      const ctx = createMockCanvasContext();
      const sampleTime =
        cut.id === "knitx_manifesto" ? 20.0 : getCutDuration(cut.id) * 0.45;
      const act = getActiveAct(sampleTime, cut.id);
      assert.ok(act.id.length > 0);

      renderTrailerFrame(ctx, dims.width, dims.height, sampleTime, mockImages, {
        brandName: "KNITX",
        accentColor: "#111113",
        editionLabel: "EDITION 01",
        dropTitle: "MONSOON CONCRETE",
        dropSubtitle: "Limited editions",
        coreTitle: "KNITX CORE",
        cutId: cut.id,
        backgroundStyle: "editorial_photo",
        corePalette: DEFAULT_CORE_PALETTE,
        allowDropsClearPhotosInTeasers: false,
        shaderIntensity: 0.7,
        chromaticAmount: 0.25,
        grainAmount: 0.3,
        beatFlash: 0.5,
        soundProfile: "cinema_brass",
      });

      const drawnSources = ctx.calls
        .filter((c) => c.type === "drawImage")
        .map((c) => c.src);

      if (cut.id === "drops_glimpse" || cut.id === "knitx_manifesto") {
        assert.ok(
          !drawnSources.includes("/images/v12-drop-bomber-studio.jpg"),
          `${cut.id} must not draw clear drop photos when allowDropsClearPhotosInTeasers is false`
        );
      }
    }
  }

  for (const bgStyle of [
    "editorial_photo",
    "monochrome_noir",
    "gallery_minimal",
    "theme_studio",
  ]) {
    const ctx = createMockCanvasContext();
    renderTrailerFrame(ctx, 1920, 1080, 6.0, mockImages, {
      brandName: "KNITX",
      accentColor: "#111113",
      editionLabel: "EDITION 01",
      dropTitle: "MONSOON CONCRETE",
      dropSubtitle: "Limited editions",
      coreTitle: "KNITX CORE",
      cutId: "knitx_manifesto",
      backgroundStyle: bgStyle,
      corePalette: DEFAULT_CORE_PALETTE,
      allowDropsClearPhotosInTeasers: false,
    });
    assert.ok(ctx.calls.some((c) => c.type === "drawImage"));
  }

  const trailerEngineSrc = fs.readFileSync(path.join(srcRoot, "lib/trailer-engine.ts"), "utf8");
  const trailerShadersSrc = fs.readFileSync(path.join(srcRoot, "lib/trailer-shaders.ts"), "utf8");
  assert.equal(/#E11D2E|#FF4500/i.test(trailerEngineSrc), false, "trailer-engine.ts must not contain loud red");
  assert.equal(/#E11D2E|#FF4500/i.test(trailerShadersSrc), false, "trailer-shaders.ts must not contain loud red");
  assert.equal(/SAVE\s*₹500/i.test(trailerEngineSrc), false, "trailer-engine.ts must not contain SAVE ₹500");

  const timeline = buildFlagshipTimeline("DROP 001", "MONSOON CONCRETE", 4);
  const serializedTimeline = JSON.stringify(timeline);
  const ownedLibSources = [
    fs.readFileSync(path.join(srcRoot, "lib/storefront-config.ts"), "utf8"),
    fs.readFileSync(path.join(srcRoot, "lib/core-catalog.ts"), "utf8"),
    fs.readFileSync(path.join(srcRoot, "lib/flagship-media.ts"), "utf8"),
    trailerShadersSrc,
    trailerEngineSrc,
    serializedTimeline,
  ].join("\n");

  for (const forbidden of [
    /\b14\s*days\b/i,
    /\b2\s*weeks\b/i,
    /\btwo\s*weeks\b/i,
    /\bpost-drop\b/i,
    /\bunbranded\b/i,
    /\bmumbai\b/i,
    /\bbombay\b/i,
  ]) {
    assert.equal(
      forbidden.test(ownedLibSources),
      false,
      `Forbidden copy matched ${forbidden}`
    );
  }
});

test("Sprint 6: Home section builder, 5 Drop product card designs, and conditional future launch date contracts", () => {
  assert.equal(DEFAULT_HOME_SECTIONS.length, 26);
  assert.deepEqual(
    DEFAULT_HOME_SECTIONS.filter((s) => s.enabled).map((s) => s.id),
    [
      "home-hero",
      "home-split-campaign-feature",
      "home-core-spotlight-grid",
      "home-atelier",
      "home-waitlist",
    ]
  );
  assert.deepEqual(
    DEFAULT_HOME_SECTIONS.map((s) => s.order),
    [
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      21, 22, 23, 24, 25,
    ]
  );

  assert.equal(HOME_SECTION_CATALOG.length, 27);
  assert.equal(
    HOME_SECTION_CATALOG.find((c) => c.type === "editorial_banner")?.repeatable,
    true
  );
  assert.equal(
    HOME_SECTION_CATALOG.find((c) => c.type === "split_campaign_feature")
      ?.repeatable,
    true
  );
  assert.equal(
    HOME_SECTION_CATALOG.filter((c) => c.repeatable).length,
    2
  );

  assert.equal(PRODUCT_CARD_DESIGNS.length, 5);
  assert.deepEqual(
    PRODUCT_CARD_DESIGNS.map((d) => d.id),
    [
      "gallery_frameless",
      "editorial_poster",
      "atelier_spec",
      "split_monolith",
      "floating_lookbook",
    ]
  );
  assert.equal(DEFAULT_SITE_ACCESS.productCardDesign, "gallery_frameless");

  // Reorder + Add editorial_banner w/ XSS + Subtract section persists across mergeStorefrontConfigV2
  const xssBannerTitle = `<script>alert(1)</script> ₹500 — café 🚀`;
  const reordered = reorderOrderedItems(DEFAULT_HOME_SECTIONS, "home-core", -1);
  assert.equal(reordered[9].id, "home-core");

  const withoutWaitlist = reordered
    .filter((s) => s.id !== "home-waitlist")
    .concat({
      id: "banner-1",
      type: "editorial_banner",
      label: "Custom Statement",
      enabled: true,
      order: 99,
      customTitle: xssBannerTitle,
      customSubtitle: "Heavyweight editorial note",
      customCtaLabel: "SHOP CORE",
      customCtaHref: "/core",
    });

  const saved = mergeStorefrontConfigV2(
    {
      dropLaunchDate: "",
      siteAccess: {
        productCardDesign: "split_monolith",
        homeSections: withoutWaitlist,
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );

  const reloaded = mergeStorefrontConfigV2(
    JSON.parse(JSON.stringify(saved)),
    DEFAULT_STOREFRONT_CONFIG
  );

  assert.equal(reloaded.siteAccess.productCardDesign, "split_monolith");
  assert.equal(
    reloaded.siteAccess.homeSections.some((s) => s.id === "home-waitlist"),
    false,
    "Subtracted section must stay removed across save/reload"
  );
  assert.equal(reloaded.siteAccess.homeSections.length, 26);
  assert.deepEqual(
    reloaded.siteAccess.homeSections.map((s) => s.order),
    [
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      21, 22, 23, 24, 25,
    ]
  );
  const banner = reloaded.siteAccess.homeSections.find((s) => s.id === "banner-1");
  assert.ok(banner);
  assert.equal(banner.customTitle, xssBannerTitle);

  // Empty homeSections array is preserved (not overwritten by defaults)
  const emptySections = mergeStorefrontConfigV2(
    { siteAccess: { homeSections: [] } },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.deepEqual(emptySections.siteAccess.homeSections, []);

  // Invalid productCardDesign & malformed/duplicate homeSections sanitize cleanly
  const sanitized = mergeStorefrontConfigV2(
    {
      siteAccess: {
        productCardDesign: "invalid_card",
        homeSections: [
          { id: "dup", type: "hero", label: "Hero 1", enabled: true, order: 2 },
          { id: "dup", type: "hero", label: "Hero Duplicate", enabled: false, order: 0 },
          { id: "bad", type: "nonexistent_type", label: "Bad", enabled: true, order: 1 },
          null,
        ],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(sanitized.siteAccess.productCardDesign, "gallery_frameless");
  assert.equal(sanitized.siteAccess.homeSections.length, 1);
  assert.equal(sanitized.siteAccess.homeSections[0].label, "Hero 1");
  assert.equal(sanitized.siteAccess.homeSections[0].order, 0);

  // Non-array homeSections falls back to DEFAULT_HOME_SECTIONS
  const nonArrayFallback = mergeStorefrontConfigV2(
    { siteAccess: { homeSections: "corrupt" } },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(nonArrayFallback.siteAccess.homeSections.length, 26);

  // isFutureLaunchDate & dropLaunchDate === ""
  const fixedNow = Date.parse("2026-12-03T00:00:00.000Z");
  assert.equal(DEFAULT_STOREFRONT_CONFIG.dropLaunchDate, "");
  assert.equal(isFutureLaunchDate("", fixedNow), false);
  assert.equal(isFutureLaunchDate("   ", fixedNow), false);
  assert.equal(isFutureLaunchDate(null, fixedNow), false);
  assert.equal(isFutureLaunchDate(undefined, fixedNow), false);
  assert.equal(isFutureLaunchDate("not-a-date", fixedNow), false);
  assert.equal(isFutureLaunchDate("2026-12-02T23:59:59.000Z", fixedNow), false);
  assert.equal(isFutureLaunchDate("2026-12-03T00:00:00.000Z", fixedNow), false);
  assert.equal(isFutureLaunchDate("2026-12-03T00:00:01.000Z", fixedNow), true);

  // Explicit "" clears a previously dated launchDate
  const withDate = mergeStorefrontConfigV2(
    { dropLaunchDate: "2027-01-01T00:00:00.000Z" },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(withDate.dropLaunchDate, "2027-01-01T00:00:00.000Z");
  const clearedDate = mergeStorefrontConfigV2(
    { dropLaunchDate: "" },
    withDate
  );
  assert.equal(clearedDate.dropLaunchDate, "");
});

test("Sprint 7, 8 & 9: 27 HomeSectionType catalog, 26 defaults (7 active + 19 hidden), toggle/reorder/remove persistence, 36-item cap, Set Builder & Core photos", () => {
  const expectedTypes = [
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
  assert.deepEqual(
    HOME_SECTION_CATALOG.map((c) => c.type),
    expectedTypes
  );

  const nonRepeatableCatalogChecks = [
    [
      "fabric_manifesto",
      "Textile & GSM Spec Bar",
      "Heavyweight fabric architecture & dye-lot specs",
    ],
    [
      "lookbook_marquee",
      "Editorial Lookbook Strip",
      "4-frame campaign photography strip linking Core & Drops",
    ],
    [
      "campaign_film",
      "Campaign Film Teaser",
      "Widescreen House Film preview linking into /trailer",
    ],
    [
      "manifesto_ticker",
      "Studio Manifesto Ticker",
      "High-contrast architectural spec ribbon across the page",
    ],
    [
      "founder_quote",
      "House Manifesto Quote",
      "Minimalist editorial pull-quote interlude (editable copy)",
    ],
    [
      "membership_perks",
      "Collector & Core Standards",
      "3-column architectural breakdown of house standards",
    ],
    [
      "drops_coming_soon",
      "Drops Coming Soon Showcase",
      "Classified dark runway teaser for upcoming Drops with conditional countdown & waitlist CTA",
    ],
    [
      "core_spotlight_grid",
      "Core Best-Sellers Spotlight",
      "3-piece direct shoppable KNITX Core showcase cards",
    ],
    [
      "archive_preview",
      "Editions Archive Timeline",
      "Horizontal roadmap of Editions, Core, Community Ballot & Residency",
    ],
    [
      "social_proof_press",
      "House Craft Metrics Strip",
      "4-column heavyweight GSM, zero-deadstock & India craft ledger",
    ],
    [
      "edition_vault_ticker",
      "Dual Kinetic Runway Ticker",
      "Counter-scrolling monumental display typography & atelier serial wall",
    ],
    [
      "kinetic_runway_deck",
      "Expanding Runway Curtain",
      "5-panel hover-expanding editorial fashion accordion lookbook",
    ],
    [
      "atelier_dissection",
      "Garment X-Ray Anatomy Studio",
      "Interactive 5-pin garment dissection inspector with live GSM comparator",
    ],
    [
      "craft_before_after",
      "Drops vs Core Split Curtain",
      "Interactive draggable before/after comparator between Drops & Core worlds",
    ],
    [
      "live_fabric_loom",
      "3D Collector Pass Studio",
      "Interactive 3D-tilt brushed obsidian collector pass with live name engraving",
    ],
  ];
  for (const [type, label, description] of nonRepeatableCatalogChecks) {
    const entry = HOME_SECTION_CATALOG.find((c) => c.type === type);
    assert.ok(entry, `Missing catalog entry for ${type}`);
    assert.equal(entry.defaultLabel, label);
    assert.equal(entry.description, description);
    assert.equal(entry.repeatable, false);
  }

  const splitCampaignEntry = HOME_SECTION_CATALOG.find(
    (c) => c.type === "split_campaign_feature"
  );
  assert.equal(splitCampaignEntry?.defaultLabel, "50/50 Editorial Campaign Feature");
  assert.equal(splitCampaignEntry?.repeatable, true);

  const enabledDefaults = DEFAULT_HOME_SECTIONS.filter((s) => s.enabled);
  const hiddenDefaults = DEFAULT_HOME_SECTIONS.filter((s) => !s.enabled);
  assert.equal(enabledDefaults.length, 5);
  assert.equal(hiddenDefaults.length, 21);
  assert.deepEqual(
    enabledDefaults.map((s) => ({ id: s.id, type: s.type, order: s.order })),
    [
      { id: "home-hero", type: "hero", order: 0 },
      {
        id: "home-split-campaign-feature",
        type: "split_campaign_feature",
        order: 1,
      },
      { id: "home-core-spotlight-grid", type: "core_spotlight_grid", order: 2 },
      { id: "home-atelier", type: "atelier", order: 3 },
      { id: "home-waitlist", type: "waitlist", order: 4 },
    ]
  );
  assert.deepEqual(
    hiddenDefaults.map((s) => ({ id: s.id, type: s.type, order: s.order })),
    [
      {
        id: "home-horizontal-lookbook-reel",
        type: "horizontal_lookbook_reel",
        order: 5,
      },
      { id: "home-atelier-dissection", type: "atelier_dissection", order: 6 },
      {
        id: "home-prive-spotlight-cinema",
        type: "prive_spotlight_cinema",
        order: 7,
      },
      { id: "home-interactive-gsm-lab", type: "interactive_gsm_lab", order: 8 },
      { id: "home-drops", type: "drops", order: 9 },
      { id: "home-core", type: "core", order: 10 },
      { id: "home-community-diptych", type: "community_diptych", order: 11 },
      { id: "home-kinetic-runway-deck", type: "kinetic_runway_deck", order: 12 },
      {
        id: "home-edition-vault-ticker",
        type: "edition_vault_ticker",
        order: 13,
      },
      { id: "home-craft-before-after", type: "craft_before_after", order: 14 },
      { id: "home-live-fabric-loom", type: "live_fabric_loom", order: 15 },
      { id: "home-drops-coming-soon", type: "drops_coming_soon", order: 16 },
      { id: "home-fabric-manifesto", type: "fabric_manifesto", order: 17 },
      { id: "home-lookbook-marquee", type: "lookbook_marquee", order: 18 },
      { id: "home-campaign-film", type: "campaign_film", order: 19 },
      { id: "home-manifesto-ticker", type: "manifesto_ticker", order: 20 },
      { id: "home-founder-quote", type: "founder_quote", order: 21 },
      { id: "home-membership-perks", type: "membership_perks", order: 22 },
      { id: "home-offer-game", type: "offer_game", order: 23 },
      { id: "home-archive-preview", type: "archive_preview", order: 24 },
      { id: "home-social-proof-press", type: "social_proof_press", order: 25 },
    ]
  );

  const founderQuote = DEFAULT_HOME_SECTIONS.find(
    (s) => s.id === "home-founder-quote"
  );
  assert.equal(
    founderQuote?.customTitle,
    "WEIGHT YOU FEEL BEFORE YOU READ THE LABEL."
  );
  assert.equal(
    founderQuote?.customSubtitle,
    "Heavyweight combed Indian terry and strictly numbered editions — cut only when claimed."
  );

  // Toggling hidden Sprint 9 sections to enabled and reordering persists across mergeStorefrontConfigV2
  const toggled = DEFAULT_HOME_SECTIONS.map((s) =>
    s.id === "home-craft-before-after" ||
    s.id === "home-live-fabric-loom" ||
    s.id === "home-founder-quote"
      ? {
          ...s,
          enabled: true,
          ...(s.id === "home-founder-quote"
            ? { customTitle: "CUT FOR ₹500 — café 🚀 <script>alert(1)</script>" }
            : {}),
        }
      : s
  );
  const movedUp = reorderOrderedItems(toggled, "home-craft-before-after", -1);
  const saved = mergeStorefrontConfigV2(
    { siteAccess: { homeSections: movedUp } },
    DEFAULT_STOREFRONT_CONFIG
  );
  const reloaded = mergeStorefrontConfigV2(
    JSON.parse(JSON.stringify(saved)),
    DEFAULT_STOREFRONT_CONFIG
  );

  const splitCurtain = reloaded.siteAccess.homeSections.find(
    (s) => s.id === "home-craft-before-after"
  );
  const passStudio = reloaded.siteAccess.homeSections.find(
    (s) => s.id === "home-live-fabric-loom"
  );
  const quoteAfter = reloaded.siteAccess.homeSections.find(
    (s) => s.id === "home-founder-quote"
  );
  assert.equal(splitCurtain?.enabled, true);
  assert.equal(splitCurtain?.order, 13);
  assert.equal(passStudio?.enabled, true);
  assert.equal(quoteAfter?.enabled, true);
  assert.equal(
    quoteAfter?.customTitle,
    "CUT FOR ₹500 — café 🚀 <script>alert(1)</script>"
  );

  // Removing active/hidden Sprint 9 sections stays removed and cap of 36 is enforced
  const pruned = reloaded.siteAccess.homeSections.filter(
    (s) =>
      s.id !== "home-edition-vault-ticker" &&
      s.id !== "home-kinetic-runway-deck" &&
      s.id !== "home-atelier-dissection"
  );
  const afterPrune = mergeStorefrontConfigV2(
    { siteAccess: { homeSections: pruned } },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(afterPrune.siteAccess.homeSections.length, 23);
  assert.equal(
    afterPrune.siteAccess.homeSections.some(
      (s) => s.id === "home-edition-vault-ticker"
    ),
    false
  );
  assert.equal(
    afterPrune.siteAccess.homeSections.some(
      (s) => s.id === "home-kinetic-runway-deck"
    ),
    false
  );
  assert.equal(
    afterPrune.siteAccess.homeSections.some(
      (s) => s.id === "home-atelier-dissection"
    ),
    false
  );

  const fortyFiveBanners = Array.from({ length: 45 }, (_, idx) => ({
    id: `banner-${idx}`,
    type: "editorial_banner",
    label: `Banner ${idx}`,
    enabled: true,
    order: idx,
  }));
  const capped = mergeStorefrontConfigV2(
    { siteAccess: { homeSections: fortyFiveBanners } },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(capped.siteAccess.homeSections.length, 36);

  // Set Builder editable config & CoreSwatch.hasDedicatedPhoto round-trip
  assert.equal(DEFAULT_STOREFRONT_CONFIG.coreStore.setBuilderEnabled, true);
  assert.equal(
    DEFAULT_STOREFRONT_CONFIG.coreStore.setBuilderTitle,
    "BUILD YOUR MONOCHROME SET"
  );
  assert.equal(
    DEFAULT_STOREFRONT_CONFIG.coreStore.setBuilderSubtitle,
    "COMPLETE-THE-SET STUDIO · CORE PAIRING"
  );

  const customCore = mergeStorefrontConfigV2(
    {
      coreStore: {
        setBuilderEnabled: false,
        setBuilderTitle: "STUDIO PAIRING ₹500 — café",
        setBuilderSubtitle: "TOP + BOTTOM ARCHIVE",
        garments: CORE_COLLECTION_GARMENTS,
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(customCore.coreStore.setBuilderEnabled, false);
  assert.equal(
    customCore.coreStore.setBuilderTitle,
    "STUDIO PAIRING ₹500 — café"
  );
  assert.equal(
    customCore.coreStore.setBuilderSubtitle,
    "TOP + BOTTOM ARCHIVE"
  );
  assert.equal(customCore.coreStore.garments?.length, 6);
  const chalkHoodieSwatch = customCore.coreStore.garments?.[0]?.swatches.find(
    (s) => s.id === "chalk-bone"
  );
  assert.equal(chalkHoodieSwatch?.imageUrl, "/images/core/core-hoodie-chalk-bone.jpg");
  assert.equal(chalkHoodieSwatch?.hasDedicatedPhoto, true);

  // Every Core garment swatch photo & FLAGSHIP_MEDIA Core key exists on disk
  for (const garment of CORE_COLLECTION_GARMENTS) {
    for (const swatch of garment.swatches) {
      const diskPath = path.join(webRoot, "public", swatch.imageUrl.replace(/^\//, ""));
      assert.ok(
        fs.existsSync(diskPath),
        `Missing Core swatch asset on disk for ${garment._id}/${swatch.id}: ${diskPath}`
      );
    }
  }

  // Zero hardcoded 8-color / 8-mineral copy in logic-owned Sprint 8 files
  const sprint8LogicFiles = [
    path.join(webRoot, "src", "lib", "storefront-config.ts"),
    path.join(webRoot, "src", "lib", "core-catalog.ts"),
    path.join(webRoot, "src", "lib", "flagship-media.ts"),
    path.join(webRoot, "src", "lib", "trailer-engine.ts"),
    path.join(webRoot, "src", "app", "core", "page.tsx"),
  ];
  for (const filePath of sprint8LogicFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    for (const pattern of [/8 mineral/i, /8-color/i, /8 color/i, /8 signature/i]) {
      assert.equal(
        pattern.test(content),
        false,
        `Hardcoded color count ${pattern} found in ${filePath}`
      );
    }
  }
});

test("Sprint 10: Two Sub-Brands (Core vs Privé), ComingSoonGate trailer/background, configUpdatedAt, and pickNewestStorefrontConfig", () => {
  assert.deepEqual(MANAGED_PAGE_KEYS, [
    "home",
    "core",
    "prive",
    "drops",
    "archive",
    "vote",
    "submit",
    "atelier",
  ]);
  assert.deepEqual(NAV_PAGE_KEYS, [
    "core",
    "prive",
    "drops",
    "archive",
    "vote",
    "submit",
    "atelier",
  ]);

  // Default Privé gate & ComingSoonGate trailer/background defaults
  assert.equal(
    DEFAULT_SITE_ACCESS.siteGate.headline,
    "DESIGNED IN INDIA. BUILT TO STAY."
  );
  assert.equal(
    DEFAULT_SITE_ACCESS.siteGate.subline,
    "Join the founding list for early entry to KNITX Core and KNITX Privé."
  );
  assert.equal(DEFAULT_SITE_ACCESS.siteGate.showTrailerButton, true);
  assert.equal(
    DEFAULT_SITE_ACCESS.siteGate.backgroundImage,
    "/images/hero-editorial-light.jpg"
  );
  assert.equal(DEFAULT_SITE_ACCESS.pages.core.navBadge, "");
  assert.equal(
    DEFAULT_SITE_ACCESS.pages.core.backgroundImage,
    "/images/v13-core-hoodie-obsidian.jpg"
  );
  assert.equal(
    DEFAULT_SITE_ACCESS.pages.drops.backgroundImage,
    "/images/v13-drops-shadow-runway.jpg"
  );
  assert.equal(DEFAULT_SITE_ACCESS.pages.prive.status, "coming_soon_undated");
  assert.equal(
    DEFAULT_SITE_ACCESS.pages.prive.eyebrow,
    "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON"
  );
  assert.equal(DEFAULT_SITE_ACCESS.pages.prive.headline, "KNITX PRIVÉ");
  assert.equal(DEFAULT_SITE_ACCESS.pages.prive.navBadge, "");
  assert.equal(DEFAULT_SITE_ACCESS.pages.prive.showTrailerButton, true);
  assert.equal(
    DEFAULT_SITE_ACCESS.pages.prive.backgroundImage,
    "/images/v13-drops-shadow-runway.jpg"
  );

  // Sub-Brands defaults (AJIO vs AJIO Luxe)
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.core.enabled, true);
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.core.name, "KNITX CORE");
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.prive.enabled, true);
  assert.equal(
    DEFAULT_SUB_BRANDS_CONFIG.prive.status,
    "coming_soon_undated"
  );
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.prive.name, "KNITX PRIVÉ");
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.prive.palette.bg, "#070709");
  assert.equal(DEFAULT_SUB_BRANDS_CONFIG.prive.palette.accent, "#C9A96E");
  assert.equal(
    DEFAULT_SUB_BRANDS_CONFIG.prive.palette.displayFont,
    "instrument_serif"
  );

  // mergeSubBrandsConfig toggles, custom palette & invalid status fallback
  const mergedSub = mergeSubBrandsConfig(
    {
      core: { enabled: false, showInNav: false, name: "KNITX ESSENTIALS" },
      prive: {
        enabled: true,
        status: "live",
        trailerEnabled: false,
        palette: {
          bg: "#0B0B0F",
          accent: "#D4AF37",
          displayFont: "syne",
        },
      },
    },
    DEFAULT_SUB_BRANDS_CONFIG
  );
  assert.equal(mergedSub.core.enabled, false);
  assert.equal(mergedSub.core.showInNav, false);
  assert.equal(mergedSub.core.name, "KNITX ESSENTIALS");
  assert.equal(mergedSub.prive.status, "live");
  assert.equal(mergedSub.prive.trailerEnabled, false);
  assert.equal(mergedSub.prive.palette.bg, "#0B0B0F");
  assert.equal(mergedSub.prive.palette.accent, "#D4AF37");
  assert.equal(mergedSub.prive.palette.displayFont, "syne");
  assert.equal(mergedSub.prive.palette.ink, "#F5F0E8");

  const invalidSub = mergeSubBrandsConfig(
    {
      prive: {
        status: "bogus_status",
        palette: { displayFont: "comic_sans" },
      },
    },
    DEFAULT_SUB_BRANDS_CONFIG
  );
  assert.equal(invalidSub.prive.status, "coming_soon_undated");
  assert.equal(invalidSub.prive.palette.displayFont, "instrument_serif");

  // Full mergeStorefrontConfigV2 round-trip preserves configUpdatedAt, ComingSoonGate extensions, and subBrands
  const savedConfig = mergeStorefrontConfigV2(
    {
      configUpdatedAt: 1766000001234,
      siteAccess: {
        siteGate: {
          showTrailerButton: false,
          backgroundImage: "/images/v12-atelier-sunlit.jpg",
        },
        pages: {
          prive: {
            status: "coming_soon_dated",
            launchDate: "2027-02-01T12:00:00.000Z",
            showTrailerButton: true,
            backgroundImage: "/images/v12-drop-bomber-studio.jpg",
          },
        },
      },
      subBrands: {
        prive: {
          status: "coming_soon_dated",
          launchDate: "2027-02-01T12:00:00.000Z",
        },
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );

  assert.equal(DEFAULT_STOREFRONT_CONFIG.configUpdatedAt, 0);
  assert.equal(savedConfig.configUpdatedAt, 1766000001234);
  assert.equal(savedConfig.siteAccess.siteGate.showTrailerButton, false);
  assert.equal(
    savedConfig.siteAccess.siteGate.backgroundImage,
    "/images/v12-atelier-sunlit.jpg"
  );
  assert.equal(
    savedConfig.siteAccess.pages.prive.status,
    "coming_soon_dated"
  );
  assert.equal(
    savedConfig.siteAccess.pages.prive.backgroundImage,
    "/images/v12-drop-bomber-studio.jpg"
  );
  assert.equal(savedConfig.subBrands.prive.status, "coming_soon_dated");

  // pickNewestStorefrontConfig precedence
  const defaultCand = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 0 },
    source: "default",
  };
  const olderStudio = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 1000 },
    source: "studio",
  };
  const newerDisk = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 2000 },
    source: "disk",
  };
  const newestMemory = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 3000 },
    source: "memory",
  };
  const newestStudio = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 4000 },
    source: "studio",
  };

  assert.equal(
    pickNewestStorefrontConfig(olderStudio, newerDisk, defaultCand).source,
    "disk"
  );
  assert.equal(
    pickNewestStorefrontConfig(olderStudio, newerDisk, newestMemory, defaultCand)
      .source,
    "memory"
  );
  assert.equal(
    pickNewestStorefrontConfig(newestStudio, newerDisk, newestMemory, defaultCand)
      .source,
    "studio"
  );

  // Tie at configUpdatedAt=0 prefers non-default over default
  const zeroStudio = {
    config: { ...DEFAULT_STOREFRONT_CONFIG, configUpdatedAt: 0 },
    source: "studio",
  };
  assert.equal(
    pickNewestStorefrontConfig(defaultCand, zeroStudio).source,
    "studio"
  );
});

test("Sprint 11: Unified House / Core / Privé route classification and resolveEffectiveGate inheritance", () => {
  assert.deepEqual(PRIVE_PAGE_KEYS, [
    "prive",
    "drops",
    "archive",
    "vote",
    "submit",
  ]);
  assert.deepEqual(HOUSE_NAV_KEYS, ["core", "prive", "atelier"]);
  assert.equal(
    DEFAULT_SUB_BRANDS_CONFIG.prive.eyebrow,
    "KNITX PRIVÉ · EXCLUSIVE DROPS & SALON"
  );

  for (const k of ["prive", "drops", "archive", "vote", "submit"]) {
    assert.equal(isPriveRouteKey(k), true);
  }
  for (const k of ["home", "core", "atelier", null, undefined]) {
    assert.equal(isPriveRouteKey(k), false);
  }

  // Defaults: home, core, atelier live; all 5 Privé routes gated under brandMode="prive"
  assert.equal(
    resolveEffectiveGate(
      DEFAULT_SITE_ACCESS,
      DEFAULT_SUB_BRANDS_CONFIG,
      true,
      "home"
    ),
    null
  );
  assert.equal(
    resolveEffectiveGate(
      DEFAULT_SITE_ACCESS,
      DEFAULT_SUB_BRANDS_CONFIG,
      true,
      "core"
    ),
    null
  );
  assert.equal(
    resolveEffectiveGate(
      DEFAULT_SITE_ACCESS,
      DEFAULT_SUB_BRANDS_CONFIG,
      true,
      "atelier"
    ),
    null
  );
  assert.equal(
    resolveEffectiveGate(
      DEFAULT_SITE_ACCESS,
      DEFAULT_SUB_BRANDS_CONFIG,
      true,
      null
    ),
    null
  );

  for (const priveKey of PRIVE_PAGE_KEYS) {
    const resolved = resolveEffectiveGate(
      DEFAULT_SITE_ACCESS,
      DEFAULT_SUB_BRANDS_CONFIG,
      true,
      priveKey
    );
    assert.ok(resolved, `Expected ${priveKey} to be gated by default`);
    assert.equal(resolved.brandMode, "prive");
    assert.equal(resolved.pageKey, "prive");
    assert.equal(resolved.gate.status, "coming_soon_undated");
    assert.equal(resolved.gate.showTrailerButton, true);
    assert.equal(
      resolved.gate.backgroundImage,
      "/images/v13-drops-shadow-runway.jpg"
    );
  }

  // Flipping subBrands.prive.status = "live" unlocks all 5 Privé routes together
  const priveLiveSub = {
    ...DEFAULT_SUB_BRANDS_CONFIG,
    prive: { ...DEFAULT_SUB_BRANDS_CONFIG.prive, status: "live" },
  };
  for (const priveKey of PRIVE_PAGE_KEYS) {
    assert.equal(
      resolveEffectiveGate(DEFAULT_SITE_ACCESS, priveLiveSub, true, priveKey),
      null
    );
  }

  // Gating only vote when Privé is live gates only vote
  const voteGatedAccess = {
    ...DEFAULT_SITE_ACCESS,
    pages: {
      ...DEFAULT_SITE_ACCESS.pages,
      vote: {
        ...DEFAULT_SITE_ACCESS.pages.vote,
        status: "coming_soon_undated",
      },
    },
  };
  const voteGate = resolveEffectiveGate(
    voteGatedAccess,
    priveLiveSub,
    true,
    "vote"
  );
  assert.ok(voteGate);
  assert.equal(voteGate.pageKey, "vote");
  assert.equal(voteGate.brandMode, "prive");
  assert.equal(
    resolveEffectiveGate(voteGatedAccess, priveLiveSub, true, "drops"),
    null
  );

  // Gating/disabling core gates only core
  const coreDisabledSub = {
    ...DEFAULT_SUB_BRANDS_CONFIG,
    core: { ...DEFAULT_SUB_BRANDS_CONFIG.core, enabled: false },
  };
  const coreDisabledGate = resolveEffectiveGate(
    DEFAULT_SITE_ACCESS,
    coreDisabledSub,
    true,
    "core"
  );
  assert.ok(coreDisabledGate);
  assert.equal(coreDisabledGate.pageKey, "core");
  assert.equal(coreDisabledGate.brandMode, "core");
  assert.equal(
    resolveEffectiveGate(DEFAULT_SITE_ACCESS, coreDisabledSub, true, "atelier"),
    null
  );

  const coreFlagFalseGate = resolveEffectiveGate(
    DEFAULT_SITE_ACCESS,
    DEFAULT_SUB_BRANDS_CONFIG,
    false,
    "core"
  );
  assert.equal(coreFlagFalseGate?.brandMode, "core");

  const coreDatedAccess = {
    ...DEFAULT_SITE_ACCESS,
    pages: {
      ...DEFAULT_SITE_ACCESS.pages,
      core: {
        ...DEFAULT_SITE_ACCESS.pages.core,
        status: "coming_soon_dated",
        launchDate: "2027-03-01T00:00:00.000Z",
      },
    },
  };
  const coreDatedGate = resolveEffectiveGate(
    coreDatedAccess,
    DEFAULT_SUB_BRANDS_CONFIG,
    true,
    "core"
  );
  assert.equal(coreDatedGate?.brandMode, "core");
  assert.equal(coreDatedGate?.gate.status, "coming_soon_dated");

  // siteWideComingSoon = true gates every route with brandMode = "site"
  const siteWideAccess = {
    ...DEFAULT_SITE_ACCESS,
    siteWideComingSoon: true,
  };
  for (const key of ["home", "core", "atelier", "prive", "drops"]) {
    const res = resolveEffectiveGate(
      siteWideAccess,
      priveLiveSub,
      true,
      key
    );
    assert.ok(res);
    assert.equal(res.brandMode, "site");
    assert.equal(res.pageKey, key);
  }
  assert.equal(
    resolveEffectiveGate(siteWideAccess, priveLiveSub, true, null)?.pageKey,
    "home"
  );
});

test("Sprint 14: 5-phase launch sequence, Founder Preview, Pre-Order & GSM contracts, handmade_glimpses gate, and Community Suggestions", () => {
  // Defaults & corrupt JSON recovery
  assert.equal(DEFAULT_STOREFRONT_CONFIG.coreStore.gsmRangeLabel, "240–460 GSM");
  assert.equal(DEFAULT_STOREFRONT_CONFIG.coreStore.orderMode, "in_stock");
  assert.equal(DEFAULT_STOREFRONT_CONFIG.launchSequence.phases.length, 5);
  assert.equal(DEFAULT_PREVIEW_ACCESS.previewCode, "KNITX-PREVIEW");

  const customGsm = mergeStorefrontConfigV2(
    {
      coreStore: {
        gsmRangeLabel: "220–300 GSM",
        orderMode: "preorder",
        preorderShipDate: "2027-01-15",
        preorderBadgeText: "BATCH 01 · PRE-ORDER",
        preorderBatchCap: 150,
        preorderClaimedCount: 24,
      },
      launchSequence: "corrupt",
      previewAccess: {
        enabled: true,
        previewCode: "FOUNDER-99",
        testerEmails: ["  Tester@Knitx.IN ", "tester@knitx.in", ""],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(customGsm.coreStore.gsmRangeLabel, "220–300 GSM");
  assert.equal(customGsm.coreStore.orderMode, "preorder");
  assert.equal(customGsm.coreStore.preorderShipDate, "2027-01-15");
  assert.equal(customGsm.coreStore.preorderBatchCap, 150);
  assert.equal(customGsm.coreStore.preorderClaimedCount, 24);
  assert.equal(
    customGsm.launchSequence.activePhase,
    DEFAULT_LAUNCH_SEQUENCE.activePhase
  );
  assert.equal(customGsm.launchSequence.phases.length, 5);
  assert.deepEqual(customGsm.previewAccess.testerEmails, ["tester@knitx.in"]);

  // All 5 launch phases via applyLaunchPhasePreset
  const p1 = applyLaunchPhasePreset(
    {
      ...DEFAULT_STOREFRONT_CONFIG,
      launchSequence: {
        ...DEFAULT_LAUNCH_SEQUENCE,
        phases: DEFAULT_LAUNCH_SEQUENCE.phases.map((p) =>
          p.id === "phase_1_coming_soon"
            ? { ...p, targetDate: "2027-02-01T00:00:00.000Z", offerWheelEnabled: true }
            : p
        ),
      },
    },
    "phase_1_coming_soon"
  );
  assert.equal(p1.launchSequence.activePhase, "phase_1_coming_soon");
  assert.equal(p1.siteAccess.siteWideComingSoon, true);
  assert.equal(p1.siteAccess.siteGate.status, "coming_soon_dated");
  assert.equal(p1.siteAccess.siteGate.showOfferWidget, true);
  assert.equal(p1.engagement.gameEnabled, true);

  const p2 = applyLaunchPhasePreset(p1, "phase_2_core_preorder");
  assert.equal(p2.launchSequence.activePhase, "phase_2_core_preorder");
  assert.equal(p2.siteAccess.siteWideComingSoon, false);
  assert.equal(p2.coreStore.orderMode, "preorder");
  assert.equal(p2.subBrands.prive.glimpseMode, "sealed");

  const p3 = applyLaunchPhasePreset(p2, "phase_3_core_live");
  assert.equal(p3.launchSequence.activePhase, "phase_3_core_live");
  assert.equal(p3.coreStore.orderMode, "in_stock");
  assert.equal(p3.subBrands.prive.status, "coming_soon_undated");

  const p4 = applyLaunchPhasePreset(p3, "phase_4_prive_glimpses");
  assert.equal(p4.launchSequence.activePhase, "phase_4_prive_glimpses");
  assert.equal(p4.subBrands.prive.glimpseMode, "handmade_glimpses");
  assert.equal(p4.subBrands.prive.status, "coming_soon_undated");
  // handmade_glimpses unlocks prive & drops while archive/vote/submit remain gated
  assert.equal(
    resolveEffectiveGate(p4.siteAccess, p4.subBrands, true, "prive"),
    null
  );
  assert.equal(
    resolveEffectiveGate(p4.siteAccess, p4.subBrands, true, "drops"),
    null
  );
  assert.equal(
    resolveEffectiveGate(p4.siteAccess, p4.subBrands, true, "archive")?.pageKey,
    "prive"
  );
  assert.equal(
    resolveEffectiveGate(p4.siteAccess, p4.subBrands, true, "vote")?.pageKey,
    "prive"
  );
  assert.equal(
    resolveEffectiveGate(p4.siteAccess, p4.subBrands, true, "submit")?.pageKey,
    "prive"
  );

  const p5 = applyLaunchPhasePreset(p4, "phase_5_prive_live");
  assert.equal(p5.launchSequence.activePhase, "phase_5_prive_live");
  assert.equal(p5.subBrands.prive.status, "live");
  assert.equal(p5.subBrands.prive.glimpseMode, "live");
  assert.equal(
    resolveEffectiveGate(p5.siteAccess, p5.subBrands, true, "archive"),
    null
  );

  // hasFounderPreviewAccess
  assert.equal(
    hasFounderPreviewAccess(customGsm.previewAccess, "founder-99", null, null),
    true
  );
  assert.equal(
    hasFounderPreviewAccess(customGsm.previewAccess, null, "FOUNDER-99", null),
    true
  );
  assert.equal(
    hasFounderPreviewAccess(
      customGsm.previewAccess,
      null,
      null,
      "TESTER@knitx.in"
    ),
    true
  );
  assert.equal(
    hasFounderPreviewAccess(customGsm.previewAccess, "wrong", "wrong", "other@x.in"),
    false
  );
  assert.equal(
    hasFounderPreviewAccess(
      { ...customGsm.previewAccess, enabled: false },
      "FOUNDER-99",
      null,
      "tester@knitx.in"
    ),
    false
  );

  // resolveGarmentOrderMode
  const baseGarment = CORE_COLLECTION_GARMENTS[0];
  assert.equal(
    resolveGarmentOrderMode(baseGarment, {
      ...DEFAULT_CORE_STORE_CONFIG,
      orderMode: "preorder",
    }),
    "preorder"
  );
  assert.equal(
    resolveGarmentOrderMode(
      { ...baseGarment, orderMode: "in_stock" },
      { ...DEFAULT_CORE_STORE_CONFIG, orderMode: "preorder" }
    ),
    "in_stock"
  );
  assert.equal(
    resolveGarmentOrderMode(
      { ...baseGarment, orderMode: "sold_out" },
      DEFAULT_CORE_STORE_CONFIG
    ),
    "sold_out"
  );
  assert.equal(
    resolveGarmentOrderMode(
      { ...baseGarment, inStock: false, orderMode: "preorder" },
      DEFAULT_CORE_STORE_CONFIG
    ),
    "sold_out"
  );

  // Community suggestions engine: all 4 rules + non-mutating input + formula-safe CSV
  const fixedNow = Date.parse("2026-12-21T00:00:00.000Z");
  const snapshots = [
    {
      key: "core-buyer@knitx.in",
      visitorId: "v-1",
      email: "core-buyer@knitx.in",
      name: "=SUM(A1:A2)",
      loginCount: 2,
      totalViews: 5,
      totalDurationSec: 120,
      lastActiveAt: "2026-12-20T10:00:00.000Z",
      orderCount: 1,
      totalSpentInr: 3400,
      coreOrderCount: 1,
      dropOrderCount: 0,
      priveStatus: "none",
      pageBreakdown: { "/core": { views: 3, durationSec: 90 } },
    },
    {
      key: "applicant@knitx.in",
      visitorId: "v-2",
      email: "applicant@knitx.in",
      name: "Meera Studio",
      loginCount: 1,
      totalViews: 4,
      totalDurationSec: 95,
      lastActiveAt: "2026-12-20T12:00:00.000Z",
      orderCount: 0,
      totalSpentInr: 0,
      coreOrderCount: 0,
      dropOrderCount: 0,
      priveStatus: "applied",
      pageBreakdown: { "/prive": { views: 4, durationSec: 95 } },
    },
    {
      key: "inactive-member@knitx.in",
      visitorId: "v-3",
      email: "inactive-member@knitx.in",
      name: "Rohan",
      loginCount: 1,
      totalViews: 1,
      totalDurationSec: 15,
      lastActiveAt: "2026-12-01T10:00:00.000Z",
      orderCount: 0,
      totalSpentInr: 0,
      coreOrderCount: 0,
      dropOrderCount: 0,
      priveStatus: "member",
      pageBreakdown: { "/prive": { views: 1, durationSec: 15 } },
    },
    {
      key: "browser@knitx.in",
      visitorId: "v-4",
      email: "browser@knitx.in",
      name: "@handle",
      loginCount: 0,
      totalViews: 3,
      totalDurationSec: 70,
      lastActiveAt: "2026-12-20T15:00:00.000Z",
      orderCount: 0,
      totalSpentInr: 0,
      coreOrderCount: 0,
      dropOrderCount: 0,
      priveStatus: "none",
      pageBreakdown: { "/core": { views: 3, durationSec: 70 } },
    },
  ];
  const beforeJson = JSON.stringify(snapshots);
  const suggestions = buildCommunityActionSuggestions(snapshots, fixedNow);
  assert.equal(JSON.stringify(snapshots), beforeJson, "Input snapshots must never be mutated");
  assert.deepEqual(
    suggestions.map((s) => s.actionType),
    ["admit_prive", "invite_core_buyer", "review_inactive_member", "reengage_browser"]
  );
  assert.match(suggestions[2].reason, /never auto-removed/i);

  const csv = buildSuggestionsCsv(suggestions);
  assert.ok(csv.includes("'=SUM(A1:A2)"), "Formula prefix = must be neutralized");
  assert.ok(csv.includes("'@handle"), "Formula prefix @ must be neutralized");

  // Zero dummy customer names in admin/overview & zero luxury/hardcoded GSM copy
  const overviewSrc = fs.readFileSync(
    path.join(webRoot, "src", "app", "api", "admin", "overview", "route.ts"),
    "utf8"
  );
  for (const fake of [
    "Aarav Sharma",
    "Aarav Kapoor",
    "Diya Menon",
    "Ananya Deshmukh",
    "Kabir Malhotra",
    "FALLBACK_WAITLIST",
    "FALLBACK_ORDERS",
  ]) {
    assert.equal(
      overviewSrc.includes(fake),
      false,
      `Forbidden dummy reference ${fake} found in overview/route.ts`
    );
  }
});

test("Sprint 18: 3 new HomeSectionTypes, 4 Home Layout Presets, announcement default OFF & editable Core categories", () => {
  // Re-exported cleanly through core-catalog.ts
  assert.equal(coreCatalog.HOME_LAYOUT_PRESETS, HOME_LAYOUT_PRESETS);
  assert.equal(coreCatalog.applyHomeLayoutPreset, applyHomeLayoutPreset);
  assert.equal(DEFAULT_STOREFRONT_CONFIG.announcementEnabled, false);
  assert.equal(DEFAULT_SITE_ACCESS.activeHomeLayoutPreset, "editorial_flagship");

  // New section catalog entries
  for (const type of [
    "horizontal_lookbook_reel",
    "interactive_gsm_lab",
    "prive_spotlight_cinema",
  ]) {
    const entry = HOME_SECTION_CATALOG.find((c) => c.type === type);
    assert.ok(entry, `Missing catalog entry for ${type}`);
    assert.equal(entry.repeatable, false);
  }

  // 4 distinct Homepage Layout Presets
  assert.equal(HOME_LAYOUT_PRESETS.length, 4);
  assert.deepEqual(
    HOME_LAYOUT_PRESETS.map((p) => p.id),
    ["editorial_flagship", "kinetic_runway", "core_atelier", "prive_cinema"]
  );
  const validDefaultIds = new Set(DEFAULT_HOME_SECTIONS.map((s) => s.id));
  for (const preset of HOME_LAYOUT_PRESETS) {
    assert.ok(preset.shortLabel.startsWith("Default "));
    assert.ok(preset.wireframeBlocks.length > 0);
    assert.ok(preset.activeSectionIds.length >= 5);
    const uniqueIds = new Set(preset.activeSectionIds);
    assert.equal(uniqueIds.size, preset.activeSectionIds.length);
    for (const id of preset.activeSectionIds) {
      assert.ok(validDefaultIds.has(id), `Unknown section id ${id} in preset ${preset.id}`);
    }
  }
  assert.ok(
    HOME_LAYOUT_PRESETS.find((p) => p.id === "core_atelier")?.activeSectionIds.includes(
      "home-interactive-gsm-lab"
    )
  );
  assert.ok(
    HOME_LAYOUT_PRESETS.find((p) => p.id === "prive_cinema")?.activeSectionIds.includes(
      "home-prive-spotlight-cinema"
    )
  );

  // applyHomeLayoutPreset immutability, custom copy preservation, ordering & partial restore
  const customSections = DEFAULT_HOME_SECTIONS.map((s) =>
    s.id === "home-drops"
      ? {
          ...s,
          customTitle: "CUSTOM EDITION DROP TITLE ₹500 — café 🚀",
          customSubtitle: "Preserved subtitle",
        }
      : { ...s }
  ).concat({
    id: "banner-custom-1",
    type: "editorial_banner",
    label: "Custom Banner",
    enabled: true,
    order: 99,
    customTitle: "HOLD THIS BANNER",
  });
  const snapshotBefore = JSON.stringify(customSections);

  const priveApplied = applyHomeLayoutPreset("prive_cinema", customSections);
  assert.equal(JSON.stringify(customSections), snapshotBefore, "applyHomeLayoutPreset must stay immutable");

  const privePreset = HOME_LAYOUT_PRESETS.find((p) => p.id === "prive_cinema");
  const activeSlice = priveApplied.filter((s) => s.enabled);
  const disabledSlice = priveApplied.filter((s) => !s.enabled);
  assert.deepEqual(
    activeSlice.map((s) => s.id),
    privePreset?.activeSectionIds
  );
  assert.deepEqual(
    priveApplied.map((s) => s.order),
    priveApplied.map((_, idx) => idx)
  );
  assert.ok(disabledSlice.every((s, idx) => s.order === activeSlice.length + idx));

  const preservedDrop = priveApplied.find((s) => s.id === "home-drops");
  assert.equal(preservedDrop?.enabled, true);
  assert.equal(preservedDrop?.customTitle, "CUSTOM EDITION DROP TITLE ₹500 — café 🚀");
  assert.equal(preservedDrop?.customSubtitle, "Preserved subtitle");

  const preservedCustomBanner = priveApplied.find((s) => s.id === "banner-custom-1");
  assert.ok(preservedCustomBanner);
  assert.equal(preservedCustomBanner?.enabled, false);
  assert.equal(preservedCustomBanner?.customTitle, "HOLD THIS BANNER");

  // Missing Sprint 18 defaults in older saved arrays are safely restored
  const legacySections = DEFAULT_HOME_SECTIONS.filter(
    (s) =>
      s.id !== "home-horizontal-lookbook-reel" &&
      s.id !== "home-interactive-gsm-lab" &&
      s.id !== "home-prive-spotlight-cinema"
  );
  const coreApplied = applyHomeLayoutPreset("core_atelier", legacySections);
  assert.ok(coreApplied.some((s) => s.id === "home-interactive-gsm-lab" && s.enabled));
  assert.ok(coreApplied.some((s) => s.id === "home-horizontal-lookbook-reel"));
  assert.ok(coreApplied.some((s) => s.id === "home-prive-spotlight-cinema"));

  // mergeStorefrontConfigV2 persists activeHomeLayoutPreset and edited shorter/reordered Core categories
  assert.deepEqual(DEFAULT_CORE_STORE_CONFIG.categories, [
    "Tee",
    "Cap",
    "Sock",
    "Hoodie",
    "Sweatshirt",
    "Jogger",
  ]);
  const merged = mergeStorefrontConfigV2(
    {
      announcementEnabled: false,
      siteAccess: {
        activeHomeLayoutPreset: "core_atelier",
        homeSections: coreApplied,
      },
      coreStore: {
        categories: ["Shorts", "Hoodie"],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(merged.siteAccess.activeHomeLayoutPreset, "core_atelier");
  assert.deepEqual(merged.coreStore.categories, ["Shorts", "Hoodie"]);

  // Invalid activeHomeLayoutPreset falls back safely; explicit empty categories is preserved
  const mergedEdge = mergeStorefrontConfigV2(
    {
      siteAccess: { activeHomeLayoutPreset: "invalid_preset" },
      coreStore: { categories: [] },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(mergedEdge.siteAccess.activeHomeLayoutPreset, "editorial_flagship");
  assert.deepEqual(mergedEdge.coreStore.categories, []);
});

test("Sprint 19: clean default palette, all-page layouts, chatbot config & applyCleanDefaultExperience", () => {
  // Clean Signature Gallery defaults
  assert.equal(THEME_PRESETS.signature.surfaceTexture, "clean");
  assert.equal(DEFAULT_THEME_CONFIG.surfaceTexture, "clean");

  // All 8 sub-pages covered by DEFAULT_PAGE_LAYOUTS and PAGE_LAYOUT_CATALOG
  const subPages = [
    "core",
    "prive",
    "drops",
    "archive",
    "atelier",
    "vote",
    "submit",
    "comingSoon",
  ];
  assert.deepEqual(Object.keys(DEFAULT_PAGE_LAYOUTS).sort(), [...subPages].sort());
  assert.deepEqual(Object.keys(PAGE_LAYOUT_CATALOG).sort(), [...subPages].sort());
  for (const key of subPages) {
    assert.ok(PAGE_LAYOUT_CATALOG[key].length >= 2, `Expected >=2 layouts for ${key}`);
    assert.ok(
      PAGE_LAYOUT_CATALOG[key].some((opt) => opt.id === DEFAULT_PAGE_LAYOUTS[key]),
      `Default layout for ${key} must exist in catalog`
    );
  }

  // mergeStorefrontConfigV2 persists valid pageLayouts and falls back invalid strings
  const persistedLayouts = mergeStorefrontConfigV2(
    {
      siteAccess: {
        pageLayouts: {
          core: "minimal_grid",
          prive: "minimal_gallery",
          drops: "lookbook_split",
          archive: "vault_index",
          atelier: "fabric_dossier",
          vote: "editorial_list",
          submit: "focused_single",
          comingSoon: "split_editorial",
        },
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.deepEqual(persistedLayouts.siteAccess.pageLayouts, {
    core: "minimal_grid",
    prive: "minimal_gallery",
    drops: "lookbook_split",
    archive: "vault_index",
    atelier: "fabric_dossier",
    vote: "editorial_list",
    submit: "focused_single",
    comingSoon: "split_editorial",
  });

  const fallbackLayouts = mergeStorefrontConfigV2(
    {
      siteAccess: {
        pageLayouts: {
          core: "invalid_core",
          prive: 123,
          drops: "unknown",
        },
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.deepEqual(fallbackLayouts.siteAccess.pageLayouts, DEFAULT_PAGE_LAYOUTS);

  // Chatbot defaults, round-trip & 6-prompt cap
  assert.equal(DEFAULT_CHATBOT_CONFIG.enabled, true);
  assert.equal(DEFAULT_CHATBOT_CONFIG.quickPrompts.length, 4);
  const mergedChat = mergeStorefrontConfigV2(
    {
      chatbot: {
        enabled: false,
        assistantName: "Studio Bot ₹ — café",
        welcomeMessage: "Hello <script>alert(1)</script>",
        supportEmail: "help@knitx.in",
        quickPrompts: ["1", "2", " ", "3", "4", "5", "6", "7"],
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );
  assert.equal(mergedChat.chatbot.enabled, false);
  assert.equal(mergedChat.chatbot.assistantName, "Studio Bot ₹ — café");
  assert.equal(mergedChat.chatbot.welcomeMessage, "Hello <script>alert(1)</script>");
  assert.equal(mergedChat.chatbot.supportEmail, "help@knitx.in");
  assert.deepEqual(mergedChat.chatbot.quickPrompts, ["1", "2", "3", "4", "5", "6"]);

  // applyCleanDefaultExperience resets look while keeping savedPresets, gates & custom copy
  const messyConfig = mergeStorefrontConfigV2(
    {
      announcementEnabled: true,
      accentColor: "#E11D74",
      theme: {
        ...applyThemePreset(DEFAULT_THEME_CONFIG, "holi"),
        savedPresets: [
          {
            ...DEFAULT_THEME_CONFIG,
            id: "saved-1",
            name: "My Custom Look",
            palette: { ...DEFAULT_THEME_CONFIG.customPalette },
            createdAt: "2026-12-20T00:00:00.000Z",
          },
        ],
      },
      siteAccess: {
        siteWideComingSoon: true,
        activeHomeLayoutPreset: "prive_cinema",
        productCardDesign: "split_monolith",
        pageLayouts: persistedLayouts.siteAccess.pageLayouts,
        homeSections: DEFAULT_HOME_SECTIONS.map((s) =>
          s.id === "home-drops"
            ? { ...s, enabled: true, customTitle: "KEEP THIS TITLE" }
            : { ...s, enabled: true }
        ),
      },
    },
    DEFAULT_STOREFRONT_CONFIG
  );

  const cleaned = applyCleanDefaultExperience(messyConfig);
  assert.equal(cleaned.announcementEnabled, false);
  assert.equal(cleaned.theme.activePreset, "signature");
  assert.equal(cleaned.theme.surfaceTexture, "clean");
  assert.equal(cleaned.accentColor, DEFAULT_THEME_CONFIG.customPalette.accent);
  assert.equal(cleaned.theme.savedPresets.length, 1);
  assert.equal(cleaned.theme.savedPresets[0].name, "My Custom Look");
  assert.equal(cleaned.siteAccess.siteWideComingSoon, true);
  assert.equal(cleaned.siteAccess.activeHomeLayoutPreset, "editorial_flagship");
  assert.equal(cleaned.siteAccess.productCardDesign, "gallery_frameless");
  assert.deepEqual(cleaned.siteAccess.pageLayouts, DEFAULT_PAGE_LAYOUTS);
  assert.equal(cleaned.siteAccess.homeSections.filter((s) => s.enabled).length, 5);
  assert.equal(
    cleaned.siteAccess.homeSections.find((s) => s.id === "home-drops")?.customTitle,
    "KEEP THIS TITLE"
  );
});
