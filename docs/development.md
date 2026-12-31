# Development Guide

## Folder Conventions

- `src/app/` — App Router route groups (`(marketing)`, `(auth)`, `(application)`), API routes, layouts, loading/error boundaries. Keep routes thin: load data on the server and compose feature components.
- `src/components/ui/` — Domain-agnostic reusable primitives (`Button`, `Input`, `Card`, `Dialog`, `EmptyState`, etc.).
- `src/components/{marketing,auth,dashboard,layout,shared}/` — Cross-cutting chrome and shared layout components.
- `src/features/<domain>/` — Domain-specific vertical slices (`actions/`, `components/`, `schemas/`, `services/`, `types/`).
- `src/lib/` — Infrastructure utilities (`supabase/`, `auth/`, `env/`, `validation/`, `logging/`, `config/`, `constants/`, `utils/`).
- `src/types/` — Shared application types (`application.ts`) and generated Supabase schema types (`database.types.ts`).

## Server vs. Client Component Rules

1. **Default to Server Components.** Pages, layouts, data fetchers, and static marketing sections stay on the server.
2. **Add `"use client"` only when required:** forms using `react-hook-form`, interactive dialogs/dropdowns, theme toggles, or browser APIs.
3. **Never import `src/lib/supabase/admin.ts` or `src/lib/env/server.ts` from Client Components.** Both are guarded with `import "server-only"`.
4. **Parallelize independent server queries** with `Promise.all(...)` and rely on `React.cache()` helpers in `src/lib/auth/guards.ts`.

## Adding a Feature

1. Create `src/features/<feature-name>/` with `schemas/`, `services/`, `actions/`, `components/`, and `types/` as needed.
2. Define Zod schemas in `schemas/` first so client forms and Server Actions share one source of truth.
3. Put database read/write helpers in `services/` (marked `import "server-only"`).
4. Expose mutations as Server Actions in `actions/` returning `ActionResult<T>`.
5. Assemble pages under `src/app/(application)/dashboard/<feature>/page.tsx`.

## Adding a Database Migration

1. Add a timestamped SQL file under `supabase/migrations/` (or run `supabase migration new <name>`).
2. Enable RLS (`alter table ... enable row level security`) and add explicit `TO authenticated` policies using `(select auth.uid())` for every new public table.
3. Add indexes for all foreign key columns and common query filters.
4. Set `set search_path = ''` on every trigger or function.
5. Apply the migration and regenerate types with `npm run db:types`.

## Adding a Protected Page

1. Place the page inside `src/app/(application)/dashboard/` so it inherits both `src/proxy.ts` session refresh and `dashboard/layout.tsx` server verification.
2. Call `requireUser()` (and `requireOrganizationRole(...)` if role-restricted) inside the page or Server Action—never rely solely on layout or proxy checks.

## Adding a Server Action

Every mutation must follow this checklist:

1. Verify authentication (`await requireUser({ redirectOnFailure: false })`).
2. Verify authorization (`await requireOrganizationRole(orgId, "admin")` when organization-scoped).
3. Validate input with Zod (`schema.safeParse(input)`).
4. Execute database mutations with RLS-enforced server client (never trust a client-submitted `user_id`).
5. Return a typed `ActionResult<T>` with safe user-facing messages and log technical details via `logger`.
6. Call `revalidatePath(...)` for affected routes.

## Testing Conventions

- **Unit tests (`tests/unit/*.test.ts`):** Pure helpers (env parsing, slug validation, redirect safety, role hierarchy, formatting).
- **Component tests (`tests/components/*.test.tsx`):** Accessible form validation, empty states, and user interactions via Testing Library.
- **E2E tests (`tests/e2e/*.spec.ts`):** Playwright smoke tests for public pages, `/api/health`, auth pages, and redirects. Keep tests non-destructive and gate credentialed specs behind `test.skip(...)`.

## Naming Conventions

- Files and directories: `kebab-case` (e.g., `organization-settings-form.tsx`).
- React components & TypeScript types: `PascalCase`.
- Functions, hooks, variables: `camelCase`.
- Constants & env vars: `SCREAMING_SNAKE_CASE`.
