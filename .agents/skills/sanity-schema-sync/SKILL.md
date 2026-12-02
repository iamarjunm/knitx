---
name: sanity-schema-sync
description: Coordinates Sanity v3 schema changes between studio/ and web/ GROQ queries and types. Use when adding or modifying Sanity document types or fields.
---

Inspect the target schema in `studio/schemaTypes/` and all matching GROQ queries, API routes, and TypeScript types in `web/src/` before editing.
Agree the field contract first and ensure `web/` handles null or missing fields gracefully for existing documents in `production`.
Keep `studio/` and `web/` changes aligned, then run `pnpm --dir studio build` and `pnpm --dir web build` to catch schema or type errors.
Do not run `deploy:schema`, `seed:studio`, or `publish:sanity` against `production` without explicit user approval.
