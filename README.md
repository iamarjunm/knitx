# KNITX — Modular Streetwear Storefront & Studio Platform

KNITX is an India-crafted streetwear storefront and operations platform built as a two-app TypeScript monorepo designed to run at **₹0/month fixed hosting cost** across Vercel Hobby, Sanity Free, Firebase Spark, and Razorpay pay-per-sale checkout:

- **`web/`** — **Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4)** storefront, Admin Command Center (`/admin`), and API layer.
- **`studio/`** — Standalone **Sanity v3 Studio** (`projectId: ti0l507p`, `dataset: production`) managing drops, drop pieces, Core garments, waitlist entries, voting candidates, creator submissions, orders, leads, and analytics events.

> **For Founders & Operators:** Read [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) or open **`/admin` → Guide & Playbook** for plain-English launch playbooks and daily workflows.

---

## 1. Two-House Brand Architecture

KNITX separates everyday essentials from numbered handmade drops with distinct visual identities managed from `/admin`:

| House | Routes | Positioning & Visual System |
| --- | --- | --- |
| **KNITX House** | `/`, `/atelier`, `/profile`, `/trailer` | Sunlit editorial gallery (`#FFFFFF` / `#0A0A0A`, Syne & Monospace typography), brand narrative, craftsmanship, member dashboard, and campaign film theater. |
| **KNITX Core** | `/core`, `/core/[slug]` | Accessible, everyday heavyweight essentials — seasonal **Summer** (Tees, Caps), **Forever** (Socks), and **Winter** (460 GSM Hoodies, 440 GSM Sweatshirts, 400 GSM Joggers) with curated mineral colorways, **In-Stock / Pre-Order** switching, and an editable Monochrome Set Builder. |
| **KNITX Privé** | `/prive`, `/drops`, `/product/[slug]`, `/archive`, `/vote`, `/submit` | Exclusive numbered handmade drops, 1-of-1 collector pieces, edition archives, community design voting, and creator residency in deep brushed obsidian (`#070709`), warm ivory (`#F5F0E8`), champagne gold (`#C9A96E`), and italic *Instrument Serif* typography. |

All Privé routes inherit master Coming Soon gating when **KNITX Privé** is sealed or set to **Handmade Glimpses**, while **KNITX House**, **KNITX Core**, and **Whole-Site Coming Soon** can be toggled independently in `/admin`.

---

## 2. Platform Capabilities & Engineering Summary

- **Zero-Flash Boot Loader & Single-Viewport Coming Soon**: Global `#kx-boot-loader` blocks initial SSR/first paint until `/api/admin/settings` settles with `applyThemeVisualsToDocument(...)` synchronously, eliminating default-homepage flashes. Whole-site Coming Soon (`ComingSoonGateView`) fits cleanly in a single desktop screen (`900px` at `1440×900`, `720px` at `1280×720`) with zero header/navbar/footer, a **Two Houses Showcase**, embedded **Campaign Trailer Modal**, **Spin Launch Wheel Modal** (`#kx-gate-offer-modal` / `/api/offers/claim`, `/api/offers/validate`), and **Founding Pass Serial + Referral Link**.
- **5-Phase Launch Sequence Engine**: Switch the entire storefront cleanly between:
  1. `phase_1_coming_soon` — Whole-Site Coming Soon + Spin Wheel & Founding Pass
  2. `phase_2_core_preorder` — KNITX Core Pre-Order Batch (Privé sealed)
  3. `phase_3_core_live` — KNITX Core Live In-Stock (Privé sealed)
  4. `phase_4_prive_glimpses` — Privé Handmade Glimpses (`/prive` & `/drops` cursor-unveiled teasers + Privé Community Application)
  5. `phase_5_prive_live` — Full House Live (Core + all Privé Salon/Drops/Archive/Vote/Submit routes)
- **Founder Secret Preview**: Preview any phase privately while the public storefront remains locked using `/?preview=KNITX-PREVIEW` (configurable code + Firebase tester email whitelist + `sessionStorage`-persisted `FounderPreviewBar`).
- **Global Editable GSM & Seasonal Core Catalog**: Update `coreStore.gsmRangeLabel` (default `240–460 GSM`) once in `/admin` and propagate dynamically across the storefront, trailer engine (`trailer-engine.ts`), Coming Soon cards, and Core specs. Manage per-garment `season` (`summer` / `winter` / `forever`), `orderMode` (`inherit` / `preorder` / `in_stock` / `sold_out`), and per-colorway studio photos.
- **First-Party Analytics & Smart Community Suggestions (`/api/analytics`)**: Privacy-first, ₹0/mo tracking of page views, per-page time spent (`navigator.sendBeacon`), visitor identity, and login counts (`/admin` & `/studio` excluded). Cross-references Sanity orders, waitlist entries, and Privé community applications (`source: "prive_application"`) to surface founder review suggestions (`admit_prive`, `invite_core_buyer`, `review_inactive_member`, `reengage_browser`) with copyable email drafts, `mailto:` links, and RFC-4180 formula-safe CSV exports (`buildLeadsCsv`, `buildSuggestionsCsv`). Members are **never** auto-removed.
- **Zero Dummy Data Policy**: `/admin` and `/api/admin/overview` initialize Waitlist, Orders, and Submissions to real Sanity records (`[]` when empty).
- **Theme DNA, Homepage Builder & Trailer Engine**: Built-in Theme presets + JSON export/import, 24 `HomeSectionType` modules (23 pre-configured defaults including 5 interactive studio sections: `edition_vault_ticker`, `kinetic_runway_deck`, `atelier_dissection`, `craft_before_after`, `live_fabric_loom`), 5 Drop product card designs, and a Canvas2D/WebGL2 + Web Audio SFX Trailer Engine supporting 5 campaign cuts and `16:9` / `9:16` / `1:1` aspects.
- **Production Hardening**:
  - Lazy browser-only `getGoogleProvider()` in `web/src/lib/firebase.ts` prevents SSR `next build` crashes.
  - Published Sanity reads (`perspective: "published"`, `maxRetries: 0`, `1800ms` timeout) + atomic `.knitx-storefront-config.json` disk fallback (silently skipped on read-only serverless filesystems) + monotonic `configUpdatedAt` (`pickNewestStorefrontConfig`).
  - Razorpay server-side bundle/promo calculation (`/api/razorpay/create-order`, `/api/razorpay/verify`), Pre-Order fulfillment tagging, and HMAC SHA-256 webhook verification (`/api/razorpay/webhook`).

---

## 3. ₹0/mo Hosting Stack & Environment Setup

| Service | Plan | Role |
| --- | --- | --- |
| **Vercel** | Hobby (₹0/mo) | Next.js `web/` hosting (`Root Directory: web`) |
| **Sanity** | Free (₹0/mo) | CMS database (`ti0l507p` / `production`), media CDN, Studio |
| **Firebase** | Spark (₹0/mo) | Google & Email authentication |
| **Razorpay** | Standard (2% per transaction) | INR checkout, UPI/Cards/Netbanking & webhooks |

### A. Install Dependencies

From repository root `knitx/`:

```bash
pnpm --dir studio install
pnpm --dir web install
```

Or via root helper:

```bash
npm run install:all
```

### B. Web Environment (`web/.env.local`)

Copy `web/.env.example` to `web/.env.local` and configure:

```env
# --- Sanity CMS (Free Plan) ---
NEXT_PUBLIC_SANITY_PROJECT_ID=ti0l507p
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-03-01
SANITY_API_READ_TOKEN=
SANITY_API_WRITE_TOKEN=

# --- Firebase Authentication (Spark Free Plan) ---
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# --- Razorpay Checkout & Webhooks (INR) ---
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# --- Admin & Storefront URL ---
ADMIN_PASSCODE=KNITX-ADMIN
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### C. Sanity Studio Environment (`studio/.env`) & CORS

```env
SANITY_STUDIO_PROJECT_ID=ti0l507p
SANITY_STUDIO_DATASET=production
SANITY_API_WRITE_TOKEN=sk_your_sanity_editor_token
```

In [sanity.io/manage](https://www.sanity.io/manage) → Project `ti0l507p` → **API → CORS origins**, allow credentials for:
- `http://localhost:3000`
- `http://localhost:3333`
- `https://knitx.in` (your production domain)

---

## 4. Local Development, Sanity Setup & Deployment

### Local Development

```bash
# Start Next.js storefront on http://localhost:3000
npx pnpm --dir web dev

# Start Sanity Studio on http://localhost:3333
npx pnpm --dir studio dev
```

*(Root shortcuts `npm run dev:web` and `npm run dev:studio` are also defined in `package.json`.)*

### Sanity Schema Deploy & Idempotent Seed (Run Once Against Live Project)

```bash
# Deploy Sanity schema types (drop, product, coreGarment, siteSettings, order, waitlistEntry, leadCapture, etc.)
npx pnpm --dir studio exec sanity schema deploy

# Seed starter Drop, Core Wardrobe, Voting Candidates, Submissions & Site Settings
npx pnpm --dir studio run seed
```

*(Or from repo root: `npm run deploy:schema` and `npm run seed:studio`.)*

### Vercel Deployment (`web/`)

1. Import the repository in Vercel and set **Root Directory** to `web`.
2. Add all variables from `web/.env.example` into Vercel Project Settings → Environment Variables (set `ADMIN_PASSCODE` to a strong secret and `NEXT_PUBLIC_SITE_URL` to `https://knitx.in`).
3. Configure Razorpay Dashboard → **Webhooks** → URL `https://knitx.in/api/razorpay/webhook` for `payment.captured` and `order.paid` using `RAZORPAY_WEBHOOK_SECRET`.
4. Add your production domain to Firebase Console → Authentication → Settings → **Authorized domains**, and to Sanity **CORS origins**.

---

## 5. Verification & Quality Checks

Run from `knitx/` (or `knitx/web` / `knitx/studio`):

```bash
# Storefront contract & config regression tests
node --test web/tests/storefront-contract.test.mjs

# TypeScript static checks
npx pnpm --dir web exec tsc --noEmit
npx pnpm --dir studio exec tsc --noEmit

# ESLint check
npx pnpm --dir web lint

# Production build check (requires network for Google Fonts)
npx pnpm --dir web build
```
