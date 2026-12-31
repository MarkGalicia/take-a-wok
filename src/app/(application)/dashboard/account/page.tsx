import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { AccountForm } from "@/features/users/components/account-form";
import { getCurrentProfile, requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Account",
};

export default async function AccountPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account"
        description="Manage your profile information displayed across your organizations."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
          <CardDescription>
            Update your display name and optional avatar URL. Changes are validated server-side.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountForm
            email={user.email}
            initialDisplayName={profile?.display_name ?? ""}
            initialAvatarUrl={profile?.avatar_url ?? ""}
          />
        </CardContent>
      </Card>
    </div>
  );
}
