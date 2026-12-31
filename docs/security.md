# Security Architecture & Hardening Guide

## 1. Threat Boundaries

- **Browser / Untrusted Client:** Can invoke Server Actions, Route Handlers, and public Supabase Data API endpoints using the publishable/anon key. Never trusted for identity, tenant membership, or role claims.
- **Next.js Server (RSC, Server Actions, Proxy):** Trusted server boundary for session verification, input validation, role checks, and privileged operations.
- **Supabase PostgreSQL (RLS):** Final enforcement boundary for tenant isolation and row-level permissions.

## 2. Secret Management

- Public browser variables are strictly prefixed with `NEXT_PUBLIC_` and validated in `src/lib/env/public.ts`.
- `SUPABASE_SERVICE_ROLE_KEY` is parsed only in `src/lib/env/server.ts` (protected by `import "server-only"`) and consumed only in `src/lib/supabase/admin.ts`.
- `.env.local` and all `.env.*` files (except `.env.example`) are excluded in `.gitignore`.
- `src/lib/logging/logger.ts` automatically redacts sensitive object keys (`password`, `secret`, `token`, `cookie`, `authorization`, `service_role`, `jwt`, `session`).

## 3. Supabase Service-Role Restrictions

- `createSupabaseAdminClient()` bypasses Row-Level Security completely.
- Do **not** use the admin client for normal user-initiated CRUD operations.
- Reserve it strictly for verified webhooks, background jobs, or administrative workflows that cannot run under an authenticated user JWT.

## 4. Row-Level Security (RLS) Assumptions

- Every table in `public` (`profiles`, `organizations`, `organization_members`, `user_preferences`) has RLS enabled.
- All policies explicitly target `TO authenticated` (never deprecated `auth.role()`) and derive identity from `(select auth.uid())`.
- All `UPDATE` policies include both `USING` and `WITH CHECK` clauses to prevent ownership reassignment.
- No broad `using (true)` policies exist.
- Internal `SECURITY DEFINER` membership lookup helpers live in the non-exposed `private` schema with `SET search_path = ''` and `EXECUTE` revoked from `PUBLIC`.
- `public.complete_onboarding` verifies `auth.uid() IS NOT NULL`, validates all parameters, pins `SET search_path = ''`, and revokes `EXECUTE` from `PUBLIC` and `anon`.
- Trigger `trg_prevent_last_owner_removal` prevents deleting or demoting the last remaining `owner` of an existing organization.

## 5. Authorization Rules

- UI hiding (such as disabling an edit button) is strictly cosmetic and never substitutes for server authorization.
- Every protected route calls `requireUser()` on the server.
- Every organization mutation enforces `requireOrganizationRole(organizationId, minimumRole)` on the server **and** relies on RLS in Postgres.
- Redirect parameters (`?next=...`) are sanitized via `getSafeRedirectPath()` to prevent open redirects (`//evil.com`, `https://...`, `/\evil.com`).
- Auth error messages avoid leaking whether an email address is registered (e.g., generic login failure and password-reset confirmation copy).

## 6. Secure Coding Checklist

- [ ] No raw SQL concatenated from untrusted input
- [ ] No `dangerouslySetInnerHTML` without documented sanitization
- [ ] All Server Actions authenticate, authorize, and validate inputs with Zod
- [ ] Raw database errors are logged server-side and never returned verbatim to the UI
- [ ] Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.ts`

## 7. Production Hardening Checklist

Before launching to real customers:

1. **Content Security Policy (CSP):** Add a strict nonce-based CSP header in `src/proxy.ts` tailored to your final analytics, font, and third-party script origins.
2. **Separate Environments:** Use dedicated Supabase projects (or branches) for Development, Preview, and Production.
3. **Auth Hardening:** Enable email confirmation, leaked-password protection, and appropriate JWT expiry in Supabase Auth settings.
4. **Rate Limiting:** Add edge/WAF rate limiting (e.g., Vercel Firewall or Upstash Ratelimit) on auth endpoints and public forms.
5. **Database Advisors:** Run Supabase Security & Performance Advisors after every migration.
6. **Observability:** Wire `src/lib/logging/logger.ts` to an external log/error monitoring platform.
