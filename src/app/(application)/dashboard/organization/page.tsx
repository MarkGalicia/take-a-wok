import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { MemberList } from "@/features/organizations/components/member-list";
import { OrganizationSettingsForm } from "@/features/organizations/components/organization-settings-form";
import { getOrganizationMembers } from "@/features/organizations/services/organization-service";
import { getCurrentOrganization, requireUser } from "@/lib/auth/guards";
import { hasRequiredRole, ORGANIZATION_ROLE_LABELS } from "@/lib/constants/roles";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Organization",
};

export default async function OrganizationPage() {
  const user = await requireUser();
  const membership = await getCurrentOrganization();

  if (!membership) {
    redirect(ROUTES.onboarding);
  }

  const members = await getOrganizationMembers(membership.organizationId);
  const canManage = hasRequiredRole(membership.role, "admin");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization"
        description="Manage workspace identity, role permissions, and member visibility."
        actions={
          <Badge variant={membership.role === "owner" ? "default" : "secondary"}>
            Your role: {ORGANIZATION_ROLE_LABELS[membership.role]}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>General settings</CardTitle>
            <CardDescription>
              Organization name and unique slug. Updates require owner or admin permissions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OrganizationSettingsForm
              organizationId={membership.organizationId}
              initialName={membership.organization.name}
              initialSlug={membership.organization.slug}
              canEdit={canManage}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
            <CardDescription>
              People with access to <strong>{membership.organization.name}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MemberList members={members} currentUserId={user.id} canInvite={canManage} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
