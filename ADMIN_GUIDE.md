# KNITX // Founder & Operator Admin Guide

Welcome to the **KNITX Admin Command Center** (`/admin`). You can also view an interactive version of this handbook inside the storefront at **`/admin` → Guide & Playbook**.

---

## 1. Signing In & Sticky Header Controls

1. Open **`/admin`** (locally `http://localhost:3000/admin`, or `https://knitx.in/admin` in production).
2. Enter your **`ADMIN_PASSCODE`** (default for local previews: `KNITX-ADMIN` — always change `ADMIN_PASSCODE` in `web/.env.local` and Vercel before going live).
3. Use the **sticky top bar** at all times:
   - **`SITE COMING SOON: OFF` / `WHOLE SITE: COMING SOON`**: 1-click switch that locks or unlocks the entire website immediately and auto-saves.
   - **`SAVE CONFIG`**: Publishes all pending edits across Themes, Pages, Sub-Brands, Core Store, Launch Sequence, and Engagement to Sanity CMS and the local config store.
   - **`OPEN LIVE STORE`**: Opens `/` in a new tab.

---

## 2. The 5-Phase Launch Playbook

Open **`/admin` → Pages & Gates → Launch Sequence (`#kx-admin-launch-sequence`)** and click **`ACTIVATE PHASE`** on any phase (then save):

| Phase | Public Experience | What Happens & What To Do |
| --- | --- | --- |
| **Phase 1 · Whole-Site Coming Soon** | Everyone sees the single-screen Coming Soon gate (`0` header/navbar/footer), Two Houses preview, Campaign Trailer modal, **Spin Launch Wheel**, and Founding Pass + Referral Link generator. | Set your optional target launch date and toggle the Offer Wheel ON to capture waitlist signups and referral shares before launch. |
| **Phase 2 · KNITX Core Pre-Order** | Homepage, `/core`, and `/atelier` open to the public. Core products show **`PRE-ORDER`** badges, estimated ship date, and batch progress. **KNITX Privé** remains sealed. | Update `Pre-Order Ship Date`, `Batch Cap`, and `Claimed Count` under **Core Catalog**. |
| **Phase 3 · KNITX Core Live** | **KNITX Core** sells in-stock immediately (`orderMode: "in_stock"`). **KNITX Privé** (`/prive`, `/drops`, `/archive`, `/vote`, `/submit`) stays Coming Soon. | Add new **Summer** (Tees/Caps), **Forever** (Socks), or **Winter** (Hoodies/Sweatshirts/Joggers) items and manage stock in **Core Catalog**. |
| **Phase 4 · Privé Handmade Glimpses** | **KNITX Core** stays live while `/prive` and `/drops` unlock interactive cursor-unveiled **Handmade Atelier Glimpses**, **`NOTIFY WHEN UNVEILED`** alerts, and the **Privé Community Application** form. | Review applicants and high-intent Core buyers inside **`/admin` → Analytics**. |
| **Phase 5 · Full House Live** | Both **KNITX Core** and **KNITX Privé** (`/prive`, `/drops`, `/archive`, `/vote`, `/submit`) are fully open. | Manage numbered drop inventory in **Catalog**, promote creator submissions in **Vote & Submissions**, and update fulfillment stages in **Orders**. |

---

## 3. Global Fabric GSM & Seasonal Core Wardrobe

Open **`/admin` → Core Catalog**:

1. **Global Fabric & GSM Range**: Edit `gsmRangeLabel` (for example `"240–460 GSM"` or `"220–320 GSM"`) and click **`SAVE CONFIG`**. This single field updates GSM readouts across the Homepage, Coming Soon gate, Core Wardrobe, Product pages, and Trailer renders.
2. **Core Order Mode & Pre-Order Batch**: Switch Core globally between **In-Stock** and **Pre-Order**, set the Pre-Order badge text, ship date, batch cap, and claimed count.
3. **Seasonal Core Products & Per-Colorway Studio Photos (`#kx-admin-core-products`)**:
   - Add or edit Core items with category (`Tee`, `Cap`, `Sock`, `Hoodie`, `Sweatshirt`, `Jogger`), **Season** (`Summer`, `Winter`, `Forever`), and per-garment **Order Mode** (`Inherit`, `Pre-Order`, `In-Stock`, `Sold Out`).
   - Use the **Per-Color Swatch Matrix** to assign dedicated studio photography (`DEDICATED PHOTO` vs `SHARED STUDIO`), set the default colorway, or click **`SYNC PALETTE COLORS TO ALL CORE PRODUCTS`** after adding a new color.
4. **Monochrome Set Builder**: Enable/disable `#monochrome-set`, edit its title/subtitle, and set bundle savings (`₹0` by default, or any flat INR amount).

---

## 4. Founder Secret Preview (Test While Public Sees Coming Soon)

Open **`/admin` → Pages & Gates → Founder Preview Access (`#kx-admin-preview-access`)**:

1. Ensure Preview Access is **ON** and review your secret code (default: `KNITX-PREVIEW`).
2. Click **`COPY SECRET PREVIEW URL`** (opens `/?preview=KNITX-PREVIEW`), OR add team/tester Google/Firebase emails into the **Tester Emails** list.
3. Open the preview URL: a subtle **Founder Preview Bar** (`#kx-founder-preview-bar`) floats at the bottom of the screen for authorized testers only (invisible to public visitors).
4. Switch live between `Public`, `Phase 1` .. `Phase 5` across reloads to inspect `/`, `/core`, and `/prive` before publishing a phase change publicly, or click **`EXIT PREVIEW`** when finished.

---

## 5. First-Party Analytics & Smart Email Suggestions

Open **`/admin` → Analytics (`#kx-admin-analytics`)**:

- **KPI Strip & Page Table**: Inspect real **Total Views**, **Unique Visitors**, **Signed-In Customers**, **Total Logins**, and **Average Time on Site** across every storefront route (`/admin` and `/studio` are automatically excluded).
- **Customer & Visitor Activity Ledger**: See every visitor or signed-in member with login count, last login timestamp, per-page time chips, total orders/spend (`₹`), and Privé application/membership status.
- **Smart Email & Privé Membership Suggestions**:
  - **Admit to Privé**: Highlights Privé applicants showing genuine browsing/sign-in engagement.
  - **Core Supporters**: Highlights repeat/early KNITX Core buyers ready for a Privé community invitation.
  - **Review Inactive Members**: Flags zero-purchase Privé members with low engagement or 14+ days of inactivity for **manual review — members are never auto-removed**.
  - **Re-Engage Browsers**: Suggests tailored sizing/pre-order follow-ups for engaged zero-order visitors.
- Click **`COPY EMAIL DRAFT`**, **`OPEN IN MAIL`**, **`EXPORT MAILING LIST CSV`**, or **`EXPORT ANALYTICS CSV`** at any time.

---

## 6. Themes, Homepage Builder, Cards & Trailers

- **Theme Studio (`Themes`)**: Switch curated theme presets, edit palette tokens & ambient effects, or export/import theme JSON.
- **Pages & Gates (`Pages`)**:
  - Drag/reorder all 23 pre-loaded **Homepage Sections** (`#kx-admin-home-builder`), enable hidden-by-default sections (including interactive studios and repeatable editorial banners), and click **`SAVE SEQUENCE NOW`**.
  - Choose among **5 Drop Product Card Designs** (`gallery_frameless`, `editorial_poster`, `atelier_spec`, `split_monolith`, `floating_lookbook`).
  - Toggle **Site-Wide**, **KNITX Core**, and **KNITX Privé** gates, custom backgrounds, and Campaign Trailer buttons.
- **Trailer Studio (`Campaign Studio` / `/trailer`)**: Configure featured cuts, ambient overlays, and background styles.

---

## 7. Production Go-Live Checklist

Before announcing your public launch on `https://knitx.in`:

- [ ] **Change Default Passcodes**: Set a strong `ADMIN_PASSCODE` in Vercel, and update `masterAccessCode` / `coreAccessCode` under `/admin` → Pages / Core.
- [ ] **Deploy Sanity Schema & Seed Once**:
  ```bash
  npx pnpm --dir studio exec sanity schema deploy
  npx pnpm --dir studio run seed
  ```
- [ ] **Configure Sanity CORS**: Allow credentials for `https://knitx.in` (and `http://localhost:3000` / `http://localhost:3333` for local dev).
- [ ] **Configure Firebase Auth**: Add `knitx.in` under Firebase Console → Authentication → Settings → **Authorized domains**, and set `NEXT_PUBLIC_FIREBASE_*` env vars in Vercel.
- [ ] **Configure Live Razorpay + Webhook**: Add `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in Vercel, and register webhook `https://knitx.in/api/razorpay/webhook` for `payment.captured` and `order.paid` in Razorpay Dashboard.
- [ ] **Verify Phase 1 or Launch Phase**: Open `/?preview=<your-code>` on production to verify every page and test checkout end-to-end before switching public access live.
