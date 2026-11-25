# Muhasebeci

App name: **Muhasebeci** (both languages; `APP_NAME` in `src/components/Logo.tsx`, mark in `LogoMark` and `src/app/icon.svg`). Repo and folder are still called accountant.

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
users · categories · properties · recurring_rules · installment_plans · transactions · login_attempts.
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

## Next.js 16 notes (learned the hard way)
- Routing guard lives in `src/proxy.ts` (not middleware.ts). It only does an optimistic cookie check plus next-intl routing; real auth is `requireUser()` / `requireAdmin()` in `src/lib/session.ts`, which read the user from the DB on every request (so deactivation is immediate).
- `cacheComponents` is deliberately OFF in `next.config.ts` (the scaffold enabled it). Every page here is per-user and dynamic; re-enable only as a conscious migration.
- Server actions do NOT refresh the page by themselves: call `revalidatePath(...)` after mutations (see `admin/users/actions.ts`).
- React 19 resets uncontrolled form fields after a form action; return the submitted values in the action state and use `defaultValue` (see `login/actions.ts`).
- In proxy matcher strings avoid backslashes (a single `\.` in a JS string silently becomes `.`); use `[.]`.
- Idle timeout (30 min, `src/lib/idle.ts`): the JWT session `maxAge` is 30 min and `src/proxy.ts` is wrapped in Auth.js `auth()` (edge-light config in `src/auth.config.ts`), so every page request re-issues the cookie; an expired cookie redirects to `/login?reason=expired`. `components/IdleTimeout.tsx` signs out after 30 min without mouse/keyboard activity (shared across tabs via localStorage) and pings `/api/auth/session` every 5 min while the user is active, so long form filling does not expire the session. Server components cannot set cookies, so `auth()` there never refreshes it.
- Login rate limiting (`src/lib/login-limit.ts`, `db/queries/login-attempts.ts`): failed sign-ins are stored in `login_attempts` (no `user_id`, pre-auth table). 5 failures per username or 20 per IP within 15 minutes block further attempts before bcrypt runs; a successful sign-in clears that username; rows older than a day are pruned.

## Recurring rules (src/lib/materialize.ts)
- `syncRuleTransactions` generates rows from the start of the current month up to 12 months ahead. Past months are never generated.
- Rebuild (after create/edit/toggle) first deletes rows that are pending, not hand-edited and from this month on; paid or edited rows stay, and a month/year that already has a kept row is not generated again (`skipOccupiedPeriods`).
- Extend mode (`rebuild = false`, for the daily cron) only adds missing periods and never deletes.
- `transactions.rule_id` and `installment_plan_id` are `ON DELETE SET NULL`, so deleting a rule or plan keeps its history.
- Editing a generated row by hand sets `is_overridden = true`, which protects it from regeneration.

## Installments
- Plans are immutable except title and category (edit updates every row's label); to change amount/count/dates delete and recreate.
- Deleting a plan removes its pending rows; paid rows stay with `installment_plan_id = NULL`.

## Deployment (Vercel Hobby, auto-deploy from GitHub)
- Repo: github.com/code1239/accountant (private). Live: https://muhasebeciapp.vercel.app . Every push to `main` deploys.
- **Commit identity matters.** Vercel Hobby blocks a deployment ("Deployment was blocked") when the commit author does not resolve to the account that owns the project. Before committing in any new checkout or cloud session run:
  `git config user.name "code1239"` and `git config user.email "40316183+code1239@users.noreply.github.com"`.
  Commits from any other address get blocked.
- Check a deployment: `gh api repos/code1239/accountant/commits/<sha>/status` (state success / failure / pending).
- Functions run in `fra1` (`vercel.json`), next to the Neon database in Frankfurt. Do not remove it: the default region is iad1 and makes every query slow.
- Vercel env vars are set by the user in the Vercel dashboard; never ask for tokens or production secrets.
