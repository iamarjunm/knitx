# BUILD.md — KNITX Customizable Storefront, Core-First Launch & Campaign Engine

## 1. Strategic Direction & Locked-In Launch Decisions

KNITX is structured as a **Core-first, admin-controlled flagship storefront**:
- **Phase 0 Reality**: **KNITX Core** launches first (1–2 months standalone runway) featuring **Hoodies, Sweatshirts, and Joggers** across an admin-editable **8-color palette** and clickable **Core Hero Collection Cards**.
- **Independent Drops**: **All "Core opens 14 days / 2 weeks / post-drop" coupling and copy must be removed.** Drops operate on their own schedule (`coming_soon_undated`, `coming_soon_dated`, `waitlist`, `live`, `sold_out`), controlled completely from `/admin`.
- **Full Admin Customizability**: Themes (`Signature`, `Christmas`, `New Year`, `Holi`, `Collection`, `Drop`, `Custom`), ambient seasonal effects, site-wide and per-page Coming Soon gates (dated or undated), Core catalog/colors/collections, Drop campaigns & access rules, offers/mini-games, and email lead capture are managed in `/admin`.
- **Copy Diet & UI/UX Polish**: Trim dense multi-sentence text blocks on hero sections and grid cards, elevate clickable collection cards into the Core hero, and modularize `AdminPortalClient.tsx` into focused tabs.
- **Cinema Campaign Studio (`/trailer` + Hero/Gate Embeds)**: Interactive WebGL (`three`) + `gsap` + Web Audio campaign suite supporting `16:9`, `9:16`, and `1:1` video export — leading with **KNITX Core** (Hoodies, Sweatshirts, Joggers & 8 colors) and keeping Drops strictly **redacted/silhouette-only** by default (`allowDropsClearPhotosInTeasers: false`).

### Locked-In Defaults Confirmed for Implementation
1. **Starter 8-Color Core Palette** (all editable in `/admin`):
   - `Washed Obsidian` (`#161618`), `Chalk Bone` (`#F2EFE9`), `Mineral Slate` (`#6E7378`), `Warm Sand` (`#C8BFA8`), `Deep Espresso` (`#332924`), `Sage Stone` (`#6D7469`), `Midnight Navy` (`#1B2432`), `Crimson Rust` (`#6E1D24`).
2. **Offer Mini-Games**: All 3 styles (`Core Scratch Card` [`vault_scratch`], `3-Tile Mystery Unlock` [`mystery_tile`], `Color Wheel Spin` [`color_spin`]) configurable in `/admin`, **disabled by default (`gameEnabled: false`)**. User-facing UI copy never uses `"vault"`.
3. **Complete-the-Set Bundle Discount**: Defaults to **`₹500` off** (`bundleDiscountInr: 500`) on Hoodie/Sweatshirt + Jogger sets, fully editable in `/admin` (including `₹0` to disable).
4. **Navbar Visibility & Default Page Gates**: Keep all nav page names (`CORE`, `DROPS`, `ARCHIVE`, `VOTE`, `SUBMIT`, `ATELIER`). Default `/`, `/core`, `/submit`, and `/atelier` to `"live"`, and default `/drops`, `/archive`, and `/vote` to `"coming_soon_undated"` — all switchable in `/admin`.

---

## 2. Data Shape & Stable Ordering

All storefront settings persist through `/api/admin/settings` → `siteSettings.customizerConfig` (Sanity) + browser `localStorage` fallback (`knitx_storefront_config_v12`), normalized by `mergeStorefrontConfigV2` (`configVersion: 2`).

### 2.1 Core State & Theme Contracts (`web/src/lib/storefront-config.ts` & `core-catalog.ts`)

```ts
export type ThemePresetId =
  | "signature"
  | "christmas"
  | "new_year"
  | "holi"
  | "collection"
  | "drop"
  | "custom";

export type AmbientEffect = "none" | "snow" | "sparkles" | "holi_powder";

export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentForeground: string;
  border: string;
}

export interface ThemeConfig {
  activePreset: ThemePresetId;
  activeCollectionThemeId?: string;
  activeDropThemeId?: string;
  customPalette: ThemePalette;
  ambientEffect: AmbientEffect;
  ambientIntensity: "subtle" | "festive";
  seasonalBadgeText?: string;
  allowRouteThemeOverride: boolean;
}

export type GateStatus =
  | "live"
  | "coming_soon_dated"
  | "coming_soon_undated"
  | "hidden";

export type ManagedPageKey =
  | "home"
  | "core"
  | "drops"
  | "archive"
  | "vote"
  | "submit"
  | "atelier";

export interface ComingSoonGate {
  status: GateStatus;
  launchDate?: string;          // Used only when status === "coming_soon_dated"
  eyebrow?: string;
  headline: string;
  subline: string;
  navBadge?: string;            // e.g. "SOON", "LIVE", ""
  showEmailSignup: boolean;
  showOfferWidget: boolean;
  allowWaitlistAccessCode: boolean;
}

export interface SiteAccessConfig {
  siteWideComingSoon: boolean;
  siteGate: ComingSoonGate;
  pages: Record<ManagedPageKey, ComingSoonGate>;
  homeFocus: "core_first" | "drops_first" | "split";
  homeDropsDisplay: "hidden" | "coming_soon_banner" | "teaser_strip" | "full_hero";
  navOrder: ManagedPageKey[];
}

export interface CoreColor {
  id: string;                   // Immutable unique slug/UUID
  name: string;
  hex: string;
  borderHex?: string;
  active: boolean;
  order: number;                // 0-based canonical display index
}

export interface CoreCollection {
  id: string;                   // Immutable unique ID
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
  order: number;                // 0-based canonical display index
}

export interface CoreStoreConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  accessMode: "open" | "community" | "locked";
  palette: CoreColor[];
  categories: string[];         // Default: ["Hoodie", "Sweatshirt", "Jogger"]
  collections: CoreCollection[];
  garments?: CoreGarment[];     // Optional admin-edited Core catalog override
  bundleDiscountInr: number;    // Default: 500
}

export type OfferGameType = "none" | "vault_scratch" | "color_spin" | "mystery_tile";

export interface OfferRewardTier {
  id: string;                   // Immutable unique ID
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
  gameEnabled: boolean;         // Default: false
  gameType: OfferGameType;
  gameTitle: string;
  gameSubtitle: string;
  requireEmailToPlay: boolean;
  onePlayPerEmail: boolean;
  rewards: OfferRewardTier[];
}

export type CampaignCutId =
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
  allowDropsClearPhotosInTeasers: boolean; // Default: false
  customHeadlineOverride?: string;
  customCtaLabel?: string;
  showAudioToggle: boolean;
}

export interface LeadRecord {
  _id: string;
  email: string;
  name?: string;
  source: string;               // e.g. "site_gate" | "page_drops" | "core_game"
  pageKey?: string;
  rewardCode?: string;
  createdAt: string;            // ISO timestamp
}
```

### 2.2 How Entries Keep a Stable Order
1. **Immutable IDs + Contiguous `order` Index**: Every editable list item (`CoreColor`, `CoreCollection`, `CoreGarment` via `_id`, `OfferRewardTier`) receives an immutable `id` when created. Mutations (`update`, `toggle`, `delete`, `reorder`) always target by `id` — never by shifting DOM index — preventing drift during concurrent edits or deletions.
2. **Array Order Is Canonical & Re-Normalized**: `reorderOrderedItems(items, id, direction)` swaps the item matching `id` with its immediate neighbor (`direction: -1 | 1`), is a no-op at boundaries (`0` or `length - 1`), and reassigns sequential `order = 0..n-1`. Rendering (`palette`, `collections`, `rewards`) reads the sorted array order directly.
3. **Navbar Canonical Order (`siteAccess.navOrder`)**: Always normalized by `mergeSiteAccessConfig` to deduplicate keys and append any missing `ManagedPageKey` in default order (`["core", "drops", "archive", "vote", "submit", "atelier"]`).
4. **Deterministic Lead Ordering**: `LeadRecord` lists sort by `createdAt` descending with `_id` lexical tie-breaking so reloads and CSV exports remain deterministic.
5. **Safe Schema & Reload Merging**: Partial or malformed JSON from `localStorage` or Sanity is passed through `mergeStorefrontConfigV2`, guaranteeing every field, nested sub-object, and array falls back cleanly without crashes or dropped entries.

---

## 3. Shared DOM IDs & Module Interface (Coordinator Contract)

### 3.1 Shared DOM IDs & Data Attributes
| Selector / ID | Element | Purpose |
|---|---|---|
| `[data-kx-theme]` | `<html>` (`document.documentElement`) | Active preset ID + CSS vars (`--kx-bg`, `--kx-surface`, `--kx-ink`, `--kx-muted`, `--kx-accent`, `--kx-accent-fg`, `--kx-border`, `--kx-badge-bg`) |
| `#kx-announcement-bar` | `<div>` | Top announcement & optional `seasonalBadgeText` pill |
| `#kx-nav` | `<nav>` | Primary navbar rendered from `siteAccess.navOrder` (`[data-page-key]` per item + optional `navBadge`) |
| `#kx-coming-soon-gate` | `<section>` | Gate container (`data-page-key="<ManagedPageKey>"`) |
| `#kx-gate-countdown` | `<div>` | Mounted-guarded `DD : HH : MM : SS` countdown (rendered only when `status === "coming_soon_dated"`) |
| `#kx-gate-email-form` | `<form>` | Email capture form wired to `POST /api/leads` |
| `#kx-gate-email-input` | `<input type="email">` | Gate email input |
| `#kx-gate-email-submit` | `<button type="submit">` | Submits lead email |
| `#kx-gate-status` | `<p>` | Inline validation/confirmation status message |
| `#kx-gate-passcode-toggle` | `<button type="button">` | Toggles optional early-preview passcode box |
| `#kx-gate-passcode-input` | `<input type="text">` | Optional early-preview passcode field |
| `#kx-gate-passcode-submit` | `<button type="submit">` | Validates early-preview passcode |
| `#kx-core-hero-collections` | `<div>` | Clickable collection cards in `/core` hero (`data-collection-id="<id>"`) |
| `#kx-core-palette-bar` | `<div>` | Admin-configured Core color swatches (`data-color-id="<id>"`) |
| `#kx-core-catalog-grid` | `<div>` | Filtered Hoodie / Sweatshirt / Jogger cards |
| `#kx-offer-widget` | `<div>` | Optional interactive mini-game widget (only mounted when `engagement.gameEnabled === true`) |
| `#kx-offer-email-input` | `<input type="email">` | Email input for claiming offer perk |
| `#kx-offer-play-btn` | `<button type="button">` | Triggers scratch/tile/spin reward reveal |
| `#kx-offer-code-output` | `<div>` | Escaped reward code display |
| `#kx-bag-promo-input` | `<input type="text">` | Promo / reward code input in `VaultBagDrawer` |
| `#kx-bag-promo-apply` | `<button type="button">` | Calls `POST /api/offers/validate` |
| `#kx-bag-discount-row` | `<div>` | Bundle / promo discount breakdown row |
| `#kx-admin-themes-tab` | `<div>` | Modular Themes & Seasonal admin tab |
| `#kx-admin-pages-tab` | `<div>` | Modular Pages & Coming Soon Gates admin tab |
| `#kx-admin-save-btn` | `<button type="button">` | Persists config via `POST /api/admin/settings` |
| `#kx-admin-leads-export-btn` | `<button type="button">` | Downloads sanitized CSV from `buildLeadsCsv` |
| `#kx-trailer-canvas` | `<canvas>` | Composite WebGL/2D canvas for `16:9` / `9:16` / `1:1` |
| `#kx-trailer-cut-select` | `<div>` / `<select>` | Switches between the 5 campaign cuts |
| `#kx-trailer-aspect-select` | `<div>` | Switches `16:9`, `9:16`, `1:1` |
| `#kx-trailer-export-btn` | `<button type="button">` | Exports 60fps `.webm` campaign video |

### 3.2 Shared Module & API Interfaces

**`web/src/lib/storefront-config.ts`** (Logic / Contract):
- Exports types (`ThemePresetId`, `ThemePalette`, `ThemeConfig`, `GateStatus`, `ManagedPageKey`, `ComingSoonGate`, `SiteAccessConfig`, `CoreColor`, `CoreCollection`, `CoreStoreConfig`, `OfferGameType`, `OfferRewardTier`, `EngagementConfig`, `CampaignCutId`, `TrailerAspect`, `CampaignStudioConfig`, `LeadRecord`)
- Exports presets & defaults (`THEME_PRESETS`, `DEFAULT_THEME_CONFIG`, `DEFAULT_CORE_PALETTE`, `DEFAULT_CORE_COLLECTIONS`, `DEFAULT_CORE_STORE_CONFIG`, `DEFAULT_SITE_ACCESS`, `DEFAULT_ENGAGEMENT_CONFIG`, `DEFAULT_CAMPAIGN_STUDIO_CONFIG`)
- Exports pure functions:
  - `resolveThemePalette(theme, collections)` → `ThemePalette`
  - `mergeStorefrontConfigV2(raw, base)` → full sanitized `StorefrontConfig`
  - `reorderOrderedItems(items, id, direction)` → immutable reordered array with normalized `.order`
  - `buildLeadsCsv(leads)` → RFC-4180 CSV string with formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`)

**`web/src/lib/core-catalog.ts`** (Catalog & Storefront Types):
- Re-exports `storefront-config.ts` contracts + defines `StorefrontConfig`, `DEFAULT_STOREFRONT_CONFIG` (`configVersion: 2`), `CORE_COLLECTION_GARMENTS`, `coreGarmentToProduct`.

**API Routes (`web/src/app/api/`)**:
- `GET /api/admin/settings` → `{ ok: true, config: StorefrontConfig, source: "studio" | "memory" | "default" }`
- `POST /api/admin/settings` (header `x-knitx-admin-code`) → validates & stores `mergeStorefrontConfigV2`, returns `{ ok: true, config, persistedToStudio }`
- `POST /api/leads` → validates `{ email, name?, source, pageKey?, rewardCode? }`, trims & deduplicates, returns `{ ok: true, lead, alreadyRegistered }` (HTTP `400` on empty/invalid email)
- `GET /api/leads` (header `x-knitx-admin-code`) → `{ ok: true, leads: LeadRecord[] }`
- `POST /api/offers/claim` & `POST /api/offers/validate` → weighted perk claim + server-side Razorpay discount verification
- `POST /api/admin/actions` → Drop campaign CRUD (`create_drop`, `update_drop`, `delete_drop`) supporting optional `launchDate`

---

## 4. File Ownership Matrix

| Role | Owned Files | Responsibilities |
|---|---|---|
| **Coordinator** (Must finish contract first) | `BUILD.md`, shared types in `web/src/lib/storefront-config.ts` & `web/src/lib/core-catalog.ts` | Establishes data shapes, stable ordering helpers, DOM IDs, and API contracts before parallel edits begin. |
| **Interface Worker** | `web/src/app/globals.css`, `web/src/context/StorefrontConfigContext.tsx`, `web/src/components/AmbientThemeOverlay.tsx`, `web/src/components/ComingSoonGateView.tsx`, `web/src/components/flagship/*`, `web/src/components/OfferGameWidget.tsx`, `web/src/components/VaultBagDrawer.tsx`, `web/src/components/admin/AdminPortalClient.tsx`, `web/src/components/admin/tabs/*`, `web/src/app/core/page.tsx` | CSS theme vars, ambient effects, Coming Soon gates, Core Hero collection cards, 8-color swatches, Copy Diet, Admin tabs, and Motion Studio UI (`FlagshipTrailerClient.tsx` / `app/trailer/page.tsx` once Phase 5 begins). |
| **Logic Worker** | `web/src/lib/storefront-config.ts` helpers (`reorderOrderedItems`, `buildLeadsCsv`, `mergeStorefrontConfigV2`), `web/src/lib/core-catalog.ts`, `web/src/lib/flagship-media.ts`, `web/src/app/api/admin/settings/route.ts`, `web/src/app/api/admin/actions/route.ts`, `web/src/app/api/leads/route.ts`, `web/src/app/api/offers/*`, `studio/schemaTypes/*`, `web/src/lib/trailer-engine.ts`, `web/src/lib/trailer-shaders.ts`, `web/tests/storefront-contract.test.mjs` | Pure state/ordering/CSV logic, backward-compatible Sanity schemas, API validation, WebGL shader/timeline engine, and automated tests. |
| **Verifier** (Read-only) | None (inspects all files & routes) | Runs tests, lint, and production build; checks rendered routes in desktop (`1440px`) and mobile (`390px`) browser viewports. |

> **Safety Rule**: Never run `seed:studio`, `deploy:schema`, `publish:sanity`, `deploy:studio`, or `git push` without explicit user approval. Never print or commit secrets from `.env` / `.env.local`.

---

## 5. Phased Implementation Plan

| Phase | Scope | User-Visible Outcome |
|---|---|---|
| **Phase 1: Config v2, Theme Engine & Copy Diet** | `StorefrontConfig` v2, CSS var theme provider (`Signature`, `Christmas`, `New Year`, `Holi`, `Collection`, `Drop`, `Custom`), ambient overlay, strip all 14-day/2-week/post-drop copy, Copy Diet on Home/Core/Drops | Whole site is live-themeable from `/admin`; Core is 100% independent from Drops. |
| **Phase 2: Site-Wide & Per-Page Coming Soon Gates + Leads API** | `ComingSoonGateView` (dated & undated), `/api/leads`, `FlagshipShell` gate wrapper & `navOrder`, Homepage `homeFocus` + `homeDropsDisplay`, `ThemesTab` + `PagesComingSoonTab` | Core, Submit, and Atelier are live while Drops/Archive/Vote (or whole site) stay Coming Soon with email capture. |
| **Phase 3: Core 8-Color Catalog & Clickable Hero Collection Cards** | Modular `CoreCatalogTab`, 8 starter colors + Hoodies/Sweatshirts/Joggers CRUD, clickable Core Hero Collection Cards, instant 8-color swatches, Complete-the-Set ₹500 bundle upsell | Standalone 1–2 month Core storefront fully manageable in `/admin`. |
| **Phase 4: Offers, Disabled-by-Default Mini-Games & Leads Export** | `OffersGamesTab`, `/api/offers/claim`, `/api/offers/validate`, optional `Core Scratch Card` / `3-Tile` / `Color Spin` (`gameEnabled: false` default), server-verified checkout discounts, Leads CSV export | Launch promo codes, optional mini-games, and safe CSV lead exports in `/admin`. |
| **Phase 5: Cinema Campaign Studio (`/trailer` — `three` + `gsap`)** | Install `three`, `@types/three`, `gsap` in `web/`; rebuild `trailer-engine.ts` + `FlagshipTrailerClient.tsx` with 5 non-mockup campaign cuts (`core_launch`, `drops_glimpse` redacted-only, `core_8_colors`, `festive_campaign`, `coming_soon_loop`), `16:9` / `9:16` / `1:1` export | 60fps WebGL cloth/particle campaign studio with audio & zero Drop spoilers. |
| **Phase 6: Drop Campaign Builder & Access Rules** | Optional `launchDate` + campaign fields in `drop.ts`, `create_drop` API, `DropCampaignsTab` | Drops launch later with custom campaign themes and gated access. |
| **Phase 7: Admin Modularization & Browser QA** | Split remaining tabs (`OverviewTab`, `DropCampaignsTab`, `OffersGamesTab`, `WaitlistTab`, `OrdersTab`), Visitor Preview mode, desktop & mobile QA | Clean modular `/admin` and full verification sign-off. |

---

## 6. Exact Launch & Check Commands

Run from `c:\Users\arjun\Downloads\knitx` (use `npx pnpm` in Git Bash if `pnpm` is not directly on `PATH`):

- **Run contract & logic tests**:
  ```bash
  node --test web/tests/storefront-contract.test.mjs
  ```
- **Run web lint**:
  ```bash
  pnpm --dir web lint
  ```
- **Run web production build**:
  ```bash
  pnpm --dir web build
  ```
- **Run Studio build** (whenever `studio/` changes):
  ```bash
  pnpm --dir studio build
  ```
- **Launch local web dev server (`http://localhost:3000`)**:
  ```bash
  pnpm run dev:web
  ```
- **Launch local Sanity Studio dev server (`http://localhost:3333`)**:
  ```bash
  pnpm run dev:studio
  ```

---

## 7. Acceptance Cases & Required Test Matrix

Automated tests in `web/tests/storefront-contract.test.mjs` plus browser verification must explicitly cover all 4 core categories below and feature acceptance cases:

### 7.1 Mandatory Core Test Matrix
1. **Reload & Persistence**:
   - *Unit + Browser*: Save custom theme preset, custom `homeDropsDisplay`, reordered `coreStore.palette` / `collections`, modified `bundleDiscountInr`, and `gameEnabled: false` via `/api/admin/settings` and `localStorage`; reload `/`, `/core`, `/drops`, and `/admin`.
   - *Expected*: Theme, gate states, ordered 8 colors, ordered collections, and settings persist across full browser reloads. Feeding corrupt JSON into `mergeStorefrontConfigV2` falls back cleanly to defaults without throwing.
2. **Export (Leads CSV + Campaign Video/PNG)**:
   - *Unit + Browser*: Export leads via `#kx-admin-leads-export-btn` (`buildLeadsCsv`) with multiple emails/sources; also export a cut from `/trailer` across `16:9`, `9:16`, `1:1` (`#kx-trailer-export-btn`).
   - *Expected*: CSV output preserves header order, properly quotes commas/quotes/newlines, and neutralizes formula injection; `.webm` / `.png` exports match live 8-color Core config and keep Drops visuals redacted when `allowDropsClearPhotosInTeasers` is `false`.
3. **Empty Input Handling**:
   - *Unit + Browser*: Submit `""` and `"   "` to `#kx-gate-email-form` / `POST /api/leads`, `#kx-gate-passcode-input`, `#kx-bag-promo-input`, and pass empty `headline`/`subline` or `launchDate: ""` with `coming_soon_undated`.
   - *Expected*: Whitespace-only emails return HTTP `400` and are never stored; empty passcodes/promos show inline errors without network crashes; undated gates render clean status without `NaN` or `Invalid Date`; `bundleDiscountInr = 0` omits bundle discount UI cleanly.
4. **Special Characters & Security (XSS + CSV Formula Safety + Unicode)**:
   - *Unit + Browser*: Enter `<script>alert(1)</script>`, `&`, `"`, `'`, `` ` ``, `*`, `_`, `#`, `[link](https://example.com)`, `,`, `=cmd|'/C calc'!A0`, `+123`, and Unicode `₹500 — café 🚀` into Coming Soon copy, promo banners, `#kx-gate-email-input` (notes/name fields), and reward labels.
   - *Expected*: React renders all copy as literal escaped text (zero script execution); `mergeStorefrontConfigV2` preserves characters verbatim across JSON save/reload; `buildLeadsCsv` prefixes dangerous formula chars (`=`, `+`, `-`, `@`) cleanly and wraps commas/quotes cleanly.

### 7.2 Storefront Feature Acceptance Cases
- **Theme Engine**: Switching `Signature`, `Christmas`, `New Year`, `Holi`, `Collection`, `Drop`, and `Custom` updates CSS vars (`data-kx-theme`) + ambient particles immediately; `/admin` stays readable regardless of storefront theme.
- **Zero 14-Day Coupling**: Search across rendered routes (`/`, `/core`, `/drops`, `/archive`, `/profile`, `/trailer`, `/admin`) confirms zero occurrences of `"14 days"`, `"2 weeks"`, `"two weeks"`, or `"post-drop"`.
- **Core-First UX & Copy Diet**: `/core` opens with clickable Hero Collection Cards + 8-color quick filter, concise card text, collapsible PDP spec accordions, and clean `1440px` + `390px` mobile layouts with zero horizontal overflow (`overflow-x-clip`) or console errors.
