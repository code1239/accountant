# Accountant

Multi-user income/expense tracker (SaaS). No public sign-up: an admin creates users (username + password).
UI languages: Turkish (default) and English. One currency per user, default TRY (display only, no FX).

## Stack
Next.js 16 (App Router, TypeScript) · Tailwind 4 · Drizzle ORM + Neon Postgres · Auth.js v5 (Credentials) ·
next-intl · zod + react-hook-form · Recharts · Resend + React Email · Vitest · date-fns.

**Next.js 16 differs from older versions** (e.g. `middleware.ts` is now `proxy.ts`). Read the matching guide in
`node_modules/next/dist/docs/` before using a Next API you are unsure about.

## Commands
- `npm run dev` — dev server
- `npm run typecheck` / `npm run lint` / `npm test` — must pass before every commit
- `npm run db:generate` — generate a Drizzle migration after editing `src/db/schema.ts`
- `npm run db:migrate` — apply migrations
- `npm run seed:admin` — create first admin from `ADMIN_USERNAME` / `ADMIN_PASSWORD`
- Copy `.env.example` to `.env.local` and fill it in.

## Data model (`src/db/schema.ts`)
users · categories · properties · recurring_rules · installment_plans · transactions.
`transactions` is the single source of truth: every screen and report reads it. Recurring rules and
installment plans only *generate* transaction rows (12-month horizon, extended by the daily cron).
Money is `numeric(14,2)`; never use floats for amounts.

## Rules
- Every table has `user_id`; every query MUST filter by the session user. Server actions start with `requireUser()` / `requireAdmin()`.
- Editing a recurring rule only regenerates future rows that are `pending` and not `is_overridden`; paid or hand-edited rows are never touched.
- Installment remainder cents go on the last installment.
- Reminder emails are opt-in (`users.reminder_enabled`, default false); sent by `/api/cron/daily` (protected by `CRON_SECRET`), one digest per user, `reminder_sent_at` prevents duplicates.
- All user-facing strings go through next-intl (`messages/tr.json`, `messages/en.json`); add both languages together.

## Workflow
- Git from the start; **commit each feature separately** with a descriptive message. Keep this file updated when architecture or commands change.
