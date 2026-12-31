import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions/auth-actions";
import { getCurrentProfile, getUserOrganizations, requireUser } from "@/lib/auth/guards";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Onboarding",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const [profile, organizations] = await Promise.all([getCurrentProfile(), getUserOrganizations()]);

  if (profile?.onboarding_completed && organizations.length > 0) {
    redirect(ROUTES.dashboard);
  }

  return (
    <div className="bg-surface flex min-h-screen flex-col">
      <header className="border-border bg-background flex h-16 items-center justify-between border-b px-4 sm:px-6">
        <BrandLogo href={ROUTES.onboarding} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}
