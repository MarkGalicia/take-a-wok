import type { OrganizationRole } from "@/lib/constants/roles";
import type { Tables } from "@/types/database.types";

export type UserProfile = Tables<"profiles">;
export type Organization = Tables<"organizations">;
export type OrganizationMemberRow = Tables<"organization_members">;
export type UserPreferences = Tables<"user_preferences">;

export type ThemePreference = UserPreferences["theme"];

export interface AuthenticatedUser {
  id: string;
  email: string;
  emailConfirmedAt: string | null;
}

export interface OrganizationMembership {
  membershipId: string;
  organizationId: string;
  role: OrganizationRole;
  joinedAt: string;
  organization: Organization;
}

export interface OrganizationMemberDetail {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  createdAt: string;
  profile: Pick<UserProfile, "id" | "email" | "display_name" | "avatar_url">;
}

/**
 * Billing-readiness domain types (extension points only — no billing provider wired yet).
 * See `docs/roadmap.md` and `docs/architecture.md` before creating billing tables.
 */
export type PlanTier = "free" | "starter" | "growth" | "enterprise";

export type SubscriptionStatus =
  "trialing" | "active" | "past_due" | "canceled" | "unpaid" | "incomplete";

export interface Entitlement {
  key: string;
  enabled: boolean;
  limit?: number | null;
}

export interface UsageLimit {
  metric: string;
  used: number;
  limit: number | null;
  period: "monthly" | "lifetime";
}

export interface BillingAccountExtension {
  organizationId: string;
  billingCustomerId: string | null;
  planTier: PlanTier;
  subscriptionStatus: SubscriptionStatus | null;
  entitlements: Entitlement[];
  usageLimits: UsageLimit[];
}
