# SaaS Starter

A production-oriented starter skeleton for modern multi-tenant SaaS applications built with **Next.js App Router**, **TypeScript (strict mode)**, **Tailwind CSS**, **Supabase SSR authentication & PostgreSQL RLS**, and **Vercel** deployment workflows.

## Purpose

This repository provides a modular architectural foundation—not a business-specific product yet—so you can rename the brand in one file (`src/lib/config/site.ts`), connect your Supabase and Vercel projects, and immediately build domain features on top of secure authentication, multi-tenant organizations, role-based access control, testing, and CI.

## Technology Stack

- **Framework:** Next.js (App Router, React Server Components by default, `src/proxy.ts` request boundary)
- **Language:** TypeScript (strict mode, `noUncheckedIndexedAccess`)
- **Styling:** Tailwind CSS v4 (CSS-first tokens, dark mode support, accessible UI primitives)
- **Auth & Database:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL migrations + RLS)
- **Validation & Forms:** Zod, React Hook Form, `@hookform/resolvers`
- **Testing:** Vitest, Testing Library, Playwright
- **Quality:** ESLint, Prettier (`prettier-plugin-tailwindcss`), GitHub Actions CI

## Prerequisites

- **Node.js** `>= 22.0.0`
- **npm** `>= 10` _(used because `npm` is bundled with Node.js in this environment; lockfile is `package-lock.json`)_
- A **Supabase** project (or Supabase CLI for local Postgres)
- A **Vercel** account & **GitHub** repository for Preview/Production deployments

## Local Installation

```bash
npm install
cp .env.example .env.local
```

## Environment Setup

Populate `.env.local` using `.env.example` as a reference. Never commit `.env.local`.

| Variable                               | Visibility  | Required         | Notes                                                         |
| -------------------------------------- | ----------- | ---------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                  | Public      | Yes              | Canonical URL (e.g. `http://localhost:3000` locally)          |
| `NEXT_PUBLIC_APP_NAME`                 | Public      | Optional         | Centralized UI brand name (defaults to `SaaS Starter`)        |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public      | For auth/DB      | Project URL from Supabase Dashboard → Settings → API          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public      | For auth/DB      | Preferred Supabase publishable key (`sb_publishable_...`)     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | Public      | Legacy fallback  | Supported automatically if publishable key is unset           |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server-only | Admin tasks only | Never prefix with `NEXT_PUBLIC_`; never import in client code |

Environment parsing is centralized in `src/lib/env/public.ts` and `src/lib/env/server.ts`.

## Supabase Setup & Running Migrations

1. Create a dedicated Supabase project (use separate projects or Supabase branches for Development, Preview, and Production—never let Preview deployments mutate production data).
2. Apply the initial migration in `supabase/migrations/20261231000000_initial_saas_foundation.sql`:
   - **With Supabase CLI:**
     ```bash
     supabase link --project-ref <your-project-ref>
     supabase db push
     ```
   - **Or** execute the migration via Supabase MCP / SQL Editor on an empty project.
3. Configure **Authentication → URL Configuration** in Supabase:
   - **Site URL:** `http://localhost:3000` (local) or your production domain
   - **Redirect URLs:**
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/auth/confirm`
     - `http://localhost:3000/reset-password`
     - `https://<your-domain>/auth/callback`
     - `https://<your-domain>/auth/confirm`
     - `https://<your-domain>/reset-password`
4. **Email confirmation:** Enabled by default in `supabase/config.toml`. When enabled, `/sign-up` instructs users to verify their email via `/auth/callback` or `/auth/confirm` before onboarding. If disabled in development, `/sign-up` redirects immediately to `/onboarding`.

## Generating Database Types

After linking your Supabase project and applying migrations, regenerate `src/types/database.types.ts`:

```bash
npm run db:types
```

## Starting Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Health check is available at `GET /api/health`.

## Running Tests & Validation

```bash
npm run test          # Vitest unit & component tests
npm run test:watch    # Vitest watch mode
npm run test:e2e      # Playwright E2E tests (runs against `npm run start`)
npm run validate      # Full non-destructive check: format:check, lint, typecheck, test, build
```

Authenticated Playwright specs skip automatically unless `E2E_TEST_EMAIL` and `E2E_TEST_PASSWORD` are set against a dedicated test Supabase project.

## Deploying to Vercel

1. Push the repository to GitHub and import it in Vercel (Framework Preset: **Next.js**, Root Directory: `.`, Install Command: `npm ci`, Build Command: `npm run build`, Node.js: `22.x`).
2. Configure environment variables separately per Vercel environment (**Development**, **Preview**, **Production**).
3. **Important:** Environment variable changes on Vercel only take effect on a new deployment—trigger a redeploy after updating env vars.
4. Keep **Preview** pointed at a staging/preview Supabase project so pull request previews never touch production data.
5. Add your Vercel Production URL (and wildcard preview callback if using a staging Supabase project) to Supabase Auth Redirect URLs.

## GitHub Workflow

- Open pull requests from feature branches (e.g., `foundation/saas-starter`) into `main`.
- `.github/workflows/ci.yml` runs `npm ci`, formatting check, ESLint, TypeScript check, Vitest, and `next build` without requiring production database credentials.
- GitHub PRs automatically trigger Vercel Preview Deployments once linked.

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Development Guide](docs/development.md)
- [Security Guide](docs/security.md)
- [Product Roadmap & Extension Points](docs/roadmap.md)

## Troubleshooting

- **`Invalid Supabase public environment configuration`:** Verify `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in `.env.local`, then restart `npm run dev`.
- **Redirected back to `/login?error=auth_callback_failed`:** Ensure `/auth/callback` and `/auth/confirm` are listed in Supabase Auth Redirect URLs and that your `NEXT_PUBLIC_APP_URL` matches the running host.
- **User stuck on `/onboarding`:** Check that migration `20261231000000_initial_saas_foundation.sql` has been applied so `public.complete_onboarding` RPC and `public.profiles` exist.

## Security Notes

See [docs/security.md](docs/security.md) for threat boundaries, secret handling, RLS design, and the production hardening checklist.
