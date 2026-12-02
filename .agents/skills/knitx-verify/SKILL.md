---
name: knitx-verify
description: Verifies KNITX web and Sanity Studio changes before delivery. Use when checking a build, UI change, API route, or bug fix.
---

Read `BUILD.md` (if present) and identify the acceptance cases and affected apps (`web/`, `studio/`).
Run `pnpm --dir web lint` and `pnpm --dir web build` (and `pnpm --dir studio build` if `studio/` changed) and record actual command results.
Launch the local app (`pnpm run dev:web` on `http://localhost:3000`, and `pnpm run dev:studio` on `http://localhost:3333` when Studio changed) and inspect affected routes in a real browser (`/`, `/drops`, `/core`, `/product/[slug]`, `/archive`, `/atelier`, `/vote`, `/submit`, `/profile`, `/admin`).
Check desktop and mobile layouts, browser console/network errors, synced static assets, and API error states without mutating production Sanity documents or running live Razorpay charges.
Report defects with steps, expected behavior, observed behavior, and owner (`web/` or `studio/`). After a repair, repeat the affected checks.
