# Muhasebeci

A multi-user income and expense tracker built with Next.js. Record transactions, let recurring items and installment plans generate future rows for you, track rent per property, and see your month at a glance.

The UI is available in Turkish (default) and English.

## Features

- **Transactions and categories:** income and expense records with custom categories
- **Recurring rules:** monthly or yearly income and expenses (rent, salary, subscriptions) are generated up to 12 months ahead; paid or hand-edited rows are never overwritten
- **Installment plans:** split a purchase into installments, with remainder cents placed on the last one
- **Properties:** link rent rules to properties and see each property's income
- **Overview dashboard:** monthly income, expense and net totals, overdue and upcoming payments, expense breakdown and a six-month trend chart
- **Admin user management:** no public sign-up; an admin creates and deactivates users
- **Security:** per-user data isolation, bcrypt-hashed passwords, rate-limited sign-in and automatic sign-out after 30 minutes of inactivity
- **Light and dark themes**, Turkish and English

## Tech stack

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Drizzle ORM with Neon Postgres, Auth.js v5 (credentials), next-intl, zod and react-hook-form, Recharts, Vitest.

## Getting started

### Requirements

- Node.js 20 or newer
- A PostgreSQL database (the app uses the Neon serverless driver, so a [Neon](https://neon.tech) database is the easiest option)

### Setup

```bash
git clone https://github.com/code1239/accountant.git
cd accountant
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `AUTH_SECRET` | Session secret; generate one with `npx auth secret` |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Credentials for the first admin account |
| `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET` | Optional; reserved for reminder emails |

Then create the tables and the first admin, and start the dev server:

```bash
npm run db:migrate
npm run seed:admin
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the admin account.

## Usage

1. Sign in as the admin and create users under **Users**.
2. Add your categories, or use the defaults.
3. Add one-off entries under **Transactions**, repeating ones under **Recurring**, and purchases paid in parts under **Installments**.
4. Mark rows as paid as they happen; the **Overview** page shows what is overdue and what is coming up in the next 14 days.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Run unit tests (Vitest) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed:admin` | Create the first admin user |
