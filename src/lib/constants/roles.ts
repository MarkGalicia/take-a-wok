export const ORGANIZATION_ROLES = ["owner", "admin", "member"] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export const ORGANIZATION_ROLE_RANK: Record<OrganizationRole, number> = {
  member: 1,
  admin: 2,
  owner: 3,
};

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

/**
 * Returns true if `actualRole` satisfies at least `minimumRole` in the role hierarchy.
 */
export function hasRequiredRole(
  actualRole: OrganizationRole,
  minimumRole: OrganizationRole
): boolean {
  return ORGANIZATION_ROLE_RANK[actualRole] >= ORGANIZATION_ROLE_RANK[minimumRole];
}

export function isOrganizationRole(value: string): value is OrganizationRole {
  return (ORGANIZATION_ROLES as readonly string[]).includes(value);
}
