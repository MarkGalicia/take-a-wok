import { AuthCard } from "@/components/auth/auth-card";
import { OnboardingForm } from "@/features/organizations/components/onboarding-form";
import { getCurrentProfile, requireUser } from "@/lib/auth/guards";

export default async function OnboardingPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile();

  return (
    <AuthCard
      title="Set up your workspace"
      description="Create your initial organization and complete your account profile."
    >
      <OnboardingForm
        initialDisplayName={profile?.display_name ?? user.email.split("@")[0] ?? ""}
      />
    </AuthCard>
  );
}
