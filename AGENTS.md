# Project

KNITX is a two-app `pnpm` monorepo for a streetwear drop platform:
- `web/`: Next.js 15 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Firebase Auth, `next-sanity`, and Razorpay INR checkout.
- `studio/`: Standalone Sanity v3 Studio (`projectId: ti0l507p`, `dataset: production`, React 18) managing drops, Vault products, orders, waitlist entries, voting candidates, creator submissions, and site settings.

## Working rules

- Agree file ownership and shared contracts (Sanity schemas, GROQ shapes, `/api/*` payloads, TypeScript types) before parallel edits.
- Keep `web/` (React 19) and `studio/` (React 18) dependencies isolated; use root `pnpm` scripts (`dev:web`, `dev:studio`, `build:web`, `build:studio`).
- Put feature-specific specs, contracts, and acceptance cases in `BUILD.md`.
- Never print, log, or commit secrets from `web/.env.local` or `studio/.env`.
- Ask before mutating the `production` Sanity dataset (`seed:studio`, `publish:sanity`), deploying (`deploy:schema`, `deploy:studio`), touching live Razorpay keys, adding paid services, or pushing changes.

## Completion

- Run `pnpm --dir web lint` and `pnpm --dir web build` (plus `pnpm --dir studio build` when `studio/` changes) and inspect affected routes in a real browser.
- Link each result to its command, screenshot, or output; keep failures and untested flows (such as live auth or payment webhooks) explicit.
