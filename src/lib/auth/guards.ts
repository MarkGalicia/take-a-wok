import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { hasRequiredRole, type OrganizationRole } from "@/lib/constants/roles";
import { ROUTES } from "@/lib/constants/routes";
import { isSupabaseConfigured } from "@/lib/env/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuthenticatedUser, OrganizationMembership, UserProfile } from "@/types/application";

export class AuthorizationError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: 401 | 403 = 403) {
    super(message);
    this.name = "AuthorizationError";
    this.statusCode = statusCode;
  }
}

/**
 * Evaluates whether a membership satisfies a minimum required organization role.
 * Exported as a pure helper so authorization logic is directly unit-testable.
 */
export function assertOrganizationRole(
  membership: Pick<OrganizationMembership, "role"> | null | undefined,
  minimumRole: OrganizationRole
): void {
  if (!membership) {
    throw new AuthorizationError("You do not belong to this organization.", 403);
  }

  if (!hasRequiredRole(membership.role, minimumRole)) {
    throw new AuthorizationError(`This action requires at least the '${minimumRole}' role.`, 403);
  }
}

/**
 * Per-request cached retrieval of the authenticated Supabase user.
 * Returns null when unauthenticated or when Supabase is not configured.
 */
export const getCurrentUser = cache(async (): Promise<AuthenticatedUser | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? "",
    emailConfirmedAt: user.email_confirmed_at ?? null,
  };
});

/**
 * Ensures an authenticated user is present.
 * In Server Components, redirects to `/login` when `redirectOnFailure` is true (default).
 * In Server Actions or API routes, pass `{ redirectOnFailure: false }` to throw `AuthorizationError`.
 */
export async function requireUser(options?: {
  redirectOnFailure?: boolean;
}): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  const shouldRedirect = options?.redirectOnFailure ?? true;

  if (!user) {
    if (shouldRedirect) {
      redirect(ROUTES.login);
    }
    throw new AuthorizationError("Authentication is required.", 401);
  }

  return user;
}

/**
 * Per-request cached profile lookup for the currently authenticated user.
 */
export const getCurrentProfile = cache(async (): Promise<UserProfile | null> => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  return data ?? null;
});

/**
 * Returns all organizations the current authenticated user belongs to.
 */
export const getUserOrganizations = cache(async (): Promise<OrganizationMembership[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("organization_members")
    .select("id, organization_id, role, created_at, organizations(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [];
  }

  const memberships: OrganizationMembership[] = [];
  for (const row of data) {
    const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
    if (!org) {
      continue;
    }
    memberships.push({
      membershipId: row.id,
      organizationId: row.organization_id,
      role: row.role,
      joinedAt: row.created_at,
      organization: org,
    });
  }

  return memberships;
});

/**
 * Resolves the active organization for the current user.
 * Selects the requested organization if the user is a member; otherwise falls back
 * to their earliest membership.
 */
export const getCurrentOrganization = cache(
  async (preferredOrganizationId?: string): Promise<OrganizationMembership | null> => {
    const memberships = await getUserOrganizations();
    if (memberships.length === 0) {
      return null;
    }

    if (preferredOrganizationId) {
      const match = memberships.find((m) => m.organizationId === preferredOrganizationId);
      if (match) {
        return match;
      }
    }

    return memberships[0] ?? null;
  }
);

/**
 * Enforces that the current user is authenticated and belongs to `organizationId`.
 */
export async function requireOrganizationMembership(
  organizationId: string
): Promise<{ user: AuthenticatedUser; membership: OrganizationMembership }> {
  const user = await requireUser({ redirectOnFailure: false });
  const memberships = await getUserOrganizations();
  const membership = memberships.find((m) => m.organizationId === organizationId);

  if (!membership) {
    throw new AuthorizationError("You do not have access to this organization.", 403);
  }

  return { user, membership };
}

/**
 * Enforces that the current user belongs to `organizationId` with at least `minimumRole`.
 */
export async function requireOrganizationRole(
  organizationId: string,
  minimumRole: OrganizationRole
): Promise<{ user: AuthenticatedUser; membership: OrganizationMembership }> {
  const { user, membership } = await requireOrganizationMembership(organizationId);
  assertOrganizationRole(membership, minimumRole);
  return { user, membership };
}
