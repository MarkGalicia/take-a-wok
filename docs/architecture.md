# Architecture Overview

This document describes the system context, application layers, authentication and authorization model, multi-tenant schema, and deployment architecture of `saas-starter`.

## 1. High-Level System Architecture

```mermaid
flowchart LR
  Browser["Browser (Client Components)"]
  Proxy["Next.js Proxy Boundary (src/proxy.ts)"]
  App["Next.js App Router (RSC, Server Actions, Route Handlers)"]
  Auth["Supabase Auth (Cookie SSR)"]
  DB["Supabase PostgreSQL (RLS + Transactional RPCs)"]
  Admin["Server-Only Admin Client (service_role)"]

  Browser -->|"HTTPS + Auth Cookies"| Proxy
  Proxy -->|"Session Refresh & Coarse Route Guard"| App
  App -->|"Anon / Publishable Key + User JWT"| Auth
  App -->|"RLS-Enforced Queries & RPCs"| DB
  App -.->|"Privileged Server Tasks Only"| Admin
  Admin -.->|"Bypasses RLS (Server-Only)"| DB
```

## 2. Application Layers

| Layer                     | Location                                         | Responsibility                                                                          |
| ------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **Routes & Layouts**      | `src/app/`                                       | Assemble screens, metadata, route-level loading/error boundaries, and server auth gates |
| **Request Boundary**      | `src/proxy.ts`, `src/lib/supabase/middleware.ts` | Refresh SSR auth cookies and redirect unauthenticated visitors from protected routes    |
| **Feature Modules**       | `src/features/{auth,users,organizations}/`       | Domain schemas, Server Actions, server services, and feature-specific UI forms          |
| **UI Primitives**         | `src/components/ui/`                             | Reusable, accessible, domain-agnostic visual components                                 |
| **Shared Libraries**      | `src/lib/`                                       | Centralized Supabase clients, env validation, auth guards, logging, validation helpers  |
| **Database & Migrations** | `supabase/migrations/`                           | Versioned PostgreSQL tables, triggers, atomic RPCs, and RLS policies                    |

## 3. Authentication & Session Flow

```mermaid
sequenceDiagram
  participant U as User Browser
  participant P as Next.js Proxy (src/proxy.ts)
  participant S as Next.js Server (RSC / Action)
  participant A as Supabase Auth
  participant D as PostgreSQL (RLS)

  U->>S: Submit Sign-Up or Login form (Server Action)
  S->>A: signUp / signInWithPassword via @supabase/ssr
  A-->>S: Set HTTP-only session cookies
  S-->>U: Redirect to /onboarding or /dashboard

  U->>P: Request /dashboard
  P->>A: getUser() & refresh cookies if needed
  A-->>P: Verified user identity
  P->>S: Forward request with refreshed cookies
  S->>S: requireUser() + getCurrentProfile() + getUserOrganizations()
  S->>D: Query with user JWT (RLS enforced)
  D-->>S: Tenant-scoped rows
  S-->>U: Streamed Server Component HTML
```

## 4. Multi-Tenant Data Relationship Diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1 via trigger"
  PROFILES ||--|| USER_PREFERENCES : "1:1 via trigger"
  PROFILES ||--o{ ORGANIZATIONS : "owns (owner_id)"
  PROFILES ||--o{ ORGANIZATION_MEMBERS : "member of"
  ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : "has members"

  AUTH_USERS {
    uuid id PK
    text email
  }

  PROFILES {
    uuid id PK,FK
    text email
    text display_name
    text avatar_url
    boolean onboarding_completed
    timestamptz created_at
    timestamptz updated_at
  }

  USER_PREFERENCES {
    uuid user_id PK,FK
    text theme
    text timezone
    text locale
    timestamptz created_at
    timestamptz updated_at
  }

  ORGANIZATIONS {
    uuid id PK
    text name
    text slug UK
    uuid owner_id FK
    timestamptz created_at
    timestamptz updated_at
  }

  ORGANIZATION_MEMBERS {
    uuid id PK
    uuid organization_id FK
    uuid user_id FK
    text role
    timestamptz created_at
  }
```

## 5. Authorization Model (Four Distinct Layers)

1. **Authentication (`getCurrentUser` / `requireUser`):** Verifies the caller's Supabase Auth JWT via `supabase.auth.getUser()`—never trusts raw cookies or client-supplied user IDs.
2. **Organization Membership (`requireOrganizationMembership`):** Verifies that the authenticated user belongs to the target organization.
3. **Role-Based Authorization (`requireOrganizationRole`):** Enforces the `owner > admin > member` hierarchy inside Server Actions and server loaders.
4. **PostgreSQL Row-Level Security (RLS):** Enforces row-level visibility and write rules inside PostgreSQL itself using non-exposed helper functions in the `private` schema and `(select auth.uid())`.

## 6. Key Architectural Decisions

- **Next.js 16 `src/proxy.ts`:** Uses the current Next.js request proxy boundary while keeping strict security checks close to data access (layouts, Server Actions, and RLS).
- **Atomic Onboarding RPC (`public.complete_onboarding`):** Avoids partial failure across profile update, organization creation, and owner membership assignment by executing them inside a single PostgreSQL transaction.
- **Constrained `text` role column over PostgreSQL `enum`:** `check (role in ('owner', 'admin', 'member'))` makes future role additions cleanly reversible without `ALTER TYPE` lock caveats.
- **Private schema for RLS helpers:** Keeping `SECURITY DEFINER` membership lookup helpers in schema `private` prevents them from being exposed as callable public Data API RPC endpoints.
- **Centralized env normalization:** `src/lib/env/public.ts` supports both modern `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` behind one normalized interface.

## 7. Extension Points

- **OAuth Providers:** Register configured providers in `src/features/auth/types/auth.types.ts` once credentials are added in Supabase.
- **Billing & Entitlements:** Domain types (`PlanTier`, `SubscriptionStatus`, `Entitlement`, `UsageLimit`, `BillingAccountExtension`) are prepared in `src/types/application.ts` without speculative empty tables.
- **Invitations:** Extend `src/features/organizations/` with an `organization_invitations` migration and email provider adapter.
- **Observability:** Wrap or replace `defaultSink` in `src/lib/logging/logger.ts` to ship structured logs to an external provider.

## 8. Deployment Architecture

- **GitHub:** Source of truth, PR code review, and automated CI validation (`.github/workflows/ci.yml`).
- **Vercel:** Connected to GitHub for isolated **Preview Deployments** per PR and **Production Deployments** from `main`.
- **Supabase:** Separate environments (or Supabase Branches) recommended for Local, Preview, and Production so preview traffic never mutates production data.
