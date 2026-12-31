import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getCurrentProfile, getUserOrganizations, requireUser } from "@/lib/auth/guards";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [profile, memberships] = await Promise.all([getCurrentProfile(), getUserOrganizations()]);

  const activeMembership = memberships[0];

  if (!profile?.onboarding_completed || !activeMembership) {
    redirect(ROUTES.onboarding);
  }

  return (
    <DashboardShell
      userEmail={user.email}
      userDisplayName={profile.display_name || user.email}
      userAvatarUrl={profile.avatar_url}
      organizationName={activeMembership.organization.name}
      organizationSlug={activeMembership.organization.slug}
      organizationRole={activeMembership.role}
      organizations={memberships.map((m) => ({
        id: m.organizationId,
        name: m.organization.name,
        slug: m.organization.slug,
        role: m.role,
      }))}
    >
      {children}
    </DashboardShell>
  );
}
