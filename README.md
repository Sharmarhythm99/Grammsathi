# GramSathi AI (Rajasthan-first MVP)
Next.js 14 · TypeScript · Tailwind · Supabase (Auth, Postgres, RLS, pgvector) · OpenAI-compatible LLM + RAG.

## Setup
1. `npm install`
2. Create a Supabase project and run `supabase/schema.sql`, then `002_extra.sql`, `003_admin.sql`, then optionally `seed_demo.sql` (demo placeholders).
3. `cp .env.example .env.local` and fill values (service-role and AI keys are server-only).
4. Sign up in the app, then run: `insert into user_roles(user_id,role) values('<your uid>','admin');`
5. Open `/admin`, add an official document (paste text from e.g. myscheme.gov.in). Mark it **Verified** only after you have checked the source. It is chunked and embedded.
6. Add rows to `schemes` / `scheme_documents` (keep status `demo` until verified).
7. `npm run dev`, open /chat and ask the scholarship question.

## How RAG works
Question -> embedding -> `match_chunks` (verified docs only) -> context + strict system prompt -> LLM -> answer + source links. No verified match = safe fallback and the LLM is not called.

## Deploy
Push to GitHub, import in Vercel, add the same env vars.

## Features
Public: home, AI chat (Hindi/English, voice, TTS, district), schemes explorer + detail + checklist, eligibility assistant, agriculture, opportunities, About/FAQ/Privacy/Terms/Disclaimer/Contact.
User: login/signup/reset, profile (state/district), dashboard (saved items, checklist progress, chats). Middleware protects /dashboard, /admin, /profile.
Admin (/admin, role checked server-side): stats, scheme add/edit/verify/delete, opportunity add/verify/remove, knowledge docs (paste or upload .txt/.md, embed, reprocess, verify/outdate, delete), AI settings, user roles, audit log.

## Known limits
Document upload supports .txt/.md only (paste text from PDFs). Rate limiting is in-memory (use Upstash/Redis in production). No live mandi/weather APIs. Content must be added and verified by an admin; nothing is pre-verified.

## Windows / ARM64 / locked-down PCs
This project ships with `.npmrc` (`omit=optional`) and `@next/swc-wasm-nodejs`, so Next.js uses the WebAssembly compiler and never loads the native `.node` file that Windows Application Control can block. If you ever see "Failed to load SWC binary": delete `node_modules` and `.next`, then run `npm install` again (do not remove `.npmrc`).

## Setup and deploy
1. `npm ci`, then `cp .env.example .env.local` and fill the values (only `NEXT_PUBLIC_*` are public).
2. In the Supabase SQL editor run `schema.sql`, `002_extra.sql`, `003_admin.sql` (optional: `seed_demo.sql`, demo data only).
3. In Supabase Auth URL settings, allow `<your-site>/reset-password` as a redirect URL.
4. `npm run dev` locally; for Vercel, import the repo and add the same variables.

## Known limitations
Not tested against a live Supabase or AI provider. Rate limits are in-memory (use Redis in production). No verified scheme data is bundled. No automated tests.
