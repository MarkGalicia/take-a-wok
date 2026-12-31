import Link from "next/link";
import { Activity, Building2, CheckCircle2, Circle, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getOrganizationMembers } from "@/features/organizations/services/organization-service";
import { getCurrentOrganization, getCurrentProfile, requireUser } from "@/lib/auth/guards";
import { ORGANIZATION_ROLE_LABELS } from "@/lib/constants/roles";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export default async function DashboardPage() {
  const user = await requireUser();
  const [profile, membership] = await Promise.all([getCurrentProfile(), getCurrentOrganization()]);

  const members = membership ? await getOrganizationMembers(membership.organizationId) : [];

  const displayName = profile?.display_name || user.email;
  const profileComplete = Boolean(profile?.display_name && profile?.onboarding_completed);

  const checklistItems = [
    {
      label: "Verify authentication session",
      done: true,
      href: ROUTES.account,
    },
    {
      label: "Complete workspace onboarding",
      done: Boolean(profile?.onboarding_completed && membership),
      href: ROUTES.onboarding,
    },
    {
      label: "Review organization details and roles",
      done: Boolean(membership),
      href: ROUTES.organization,
    },
    {
      label: "Configure theme, timezone, and locale preferences",
      done: false,
      href: ROUTES.settings,
    },
  ];

  const placeholderMetrics = [
    {
      label: "Active members",
      value: String(members.length),
      note: "Live count from organization_members",
      isPlaceholder: false,
    },
    {
      label: "Monthly usage",
      value: "—",
      note: "Placeholder — wire domain metering",
      isPlaceholder: true,
    },
    {
      label: "Active resources",
      value: "—",
      note: "Placeholder — replace with core entity",
      isPlaceholder: true,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome, ${displayName}`}
        description="Starter dashboard overview for your active organization workspace."
        actions={
          <Link
            href={ROUTES.organization}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Manage organization
          </Link>
        }
      />

      {/* Status overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Current organization
            </CardDescription>
            <CardTitle className="text-lg">
              {membership?.organization.name ?? "No organization"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground flex items-center justify-between text-xs">
            <span>/{membership?.organization.slug ?? "—"}</span>
            {membership ? (
              <Badge variant="secondary">{ORGANIZATION_ROLE_LABELS[membership.role]}</Badge>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Authentication status
            </CardDescription>
            <CardTitle className="text-lg">Authenticated</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground flex items-center justify-between text-xs">
            <span className="truncate">{user.email}</span>
            <Badge variant={user.emailConfirmedAt ? "success" : "warning"}>
              {user.emailConfirmedAt ? "Verified" : "Unverified"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Account completion
            </CardDescription>
            <CardTitle className="text-lg">
              {profileComplete ? "Complete" : "In progress"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground flex items-center justify-between text-xs">
            <span>Onboarding & profile</span>
            <Badge variant={profileComplete ? "success" : "warning"}>
              {profileComplete ? "Ready" : "Action needed"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Placeholder metrics */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-foreground text-sm font-semibold">Workspace metrics</h2>
          <Badge variant="outline">Starter placeholders</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {placeholderMetrics.map((metric) => (
            <Card key={metric.label}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardDescription>{metric.label}</CardDescription>
                  {metric.isPlaceholder ? <Badge variant="outline">Placeholder</Badge> : null}
                </div>
                <CardTitle className="text-2xl font-semibold">{metric.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-xs">{metric.note}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Activity & Quick-start checklist */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>
              Audit events and workspace activity will appear here once domain features are added.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<Activity className="h-5 w-5" aria-hidden="true" />}
              title="No activity recorded yet"
              description="This starter does not generate fabricated activity entries. Connect your domain events or audit log table here."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick-start checklist</CardTitle>
            <CardDescription>
              Foundational setup steps for customizing this starter workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-border divide-y">
              {checklistItems.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5 text-sm">
                    {item.done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="text-muted-foreground h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className={item.done ? "text-muted-foreground" : "text-foreground"}>
                      {item.label}
                    </span>
                  </div>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-foreground text-xs font-medium hover:underline"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
