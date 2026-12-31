import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { PreferencesForm } from "@/features/users/components/preferences-form";
import { getUserPreferencesById } from "@/features/users/services/user-service";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Preferences",
};

export default async function SettingsPage() {
  const user = await requireUser();
  const preferences = await getUserPreferencesById(user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Preferences"
        description="Configure your personal appearance, timezone, and locale settings."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>User preferences</CardTitle>
          <CardDescription>
            Stored in <code className="font-mono text-xs">public.user_preferences</code> and scoped
            to your account via Row-Level Security.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PreferencesForm
            initialTheme={preferences?.theme ?? "system"}
            initialTimezone={preferences?.timezone ?? "UTC"}
            initialLocale={preferences?.locale ?? "en-US"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
