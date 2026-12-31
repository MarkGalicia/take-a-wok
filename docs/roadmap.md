# Roadmap & Planned Extension Points

This starter establishes the multi-tenant SaaS foundation without implementing speculative features prematurely. The milestones below outline logical next phases and where they fit into the existing architecture.

## Milestone 1: Team Invitations & Member Management

- Add `public.organization_invitations` table (signed expiring token hash, invited email, role, inviter ID, expiry, accepted timestamp) with strict RLS.
- Add Server Actions for inviting, revoking, changing roles (respecting `trg_prevent_last_owner_removal`), and removing members in `src/features/organizations/`.
- Connect a transactional email provider (Milestone 4) to deliver invitation links.

## Milestone 2: Billing Provider Integration, Plans & Entitlements

- Connect Stripe (or preferred billing provider) using `BillingAccountExtension`, `PlanTier`, `SubscriptionStatus`, `Entitlement`, and `UsageLimit` in `src/types/application.ts`.
- Add `billing_customers` and `subscriptions` tables linked to `organizations(id)` with webhook handlers synchronized via server-only admin client and idempotency keys.
- Replace placeholder pricing tiers in `src/app/(marketing)/pricing/page.tsx`.

## Milestone 3: Audit Logs & Activity Feed

- Add an append-only `public.audit_logs` table (organization ID, actor ID, action, resource type/ID, safe metadata, timestamp).
- Populate the dashboard Recent Activity card (`src/app/(application)/dashboard/page.tsx`) with real tenant-scoped audit events.

## Milestone 4: Transactional Email Provider

- Add a centralized mailer service under `src/lib/email/` (e.g., Resend or Postmark) for invitations, billing receipts, security alerts, and contact form delivery.

## Milestone 5: Background Jobs & Webhooks

- Introduce durable queues/workflows (e.g., Vercel Queues or Workflow SDK) for asynchronous tasks such as email delivery, report exports, and webhook fan-out with retries.

## Milestone 6: Feature Flags & Usage Metering

- Wire feature flags (e.g., Vercel Flags / Flags SDK) scoped by organization plan tier and user ID.
- Implement usage metering counters tied to plan entitlements.

## Milestone 7: API Keys & Rate Limiting

- Add hashed organization API keys (`key_prefix` + SHA-256 hash) for programmatic access.
- Enforce per-IP and per-tenant rate limits at the edge/WAF layer.

## Milestone 8: Administrative Console & Observability

- Build an internal ops console protected by strict app-level admin claims (`app_metadata`, never `user_metadata`).
- Connect `src/lib/logging/logger.ts` and OpenTelemetry (`@vercel/otel`) to an observability backend.

## Milestone 9: Data Export & Account Deletion (Compliance)

- Provide self-service GDPR/CCPA JSON data export and verified account/organization deletion workflows with explicit ownership transfer prompts.
