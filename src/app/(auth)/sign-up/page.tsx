import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import { getCurrentUser } from "@/lib/auth/guards";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Create account",
};

export default async function SignUpPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(ROUTES.dashboard);
  }

  return (
    <AuthCard
      title="Create an account"
      description="Register with your email address to set up your organization workspace."
      footer={
        <>
          Already have an account?{" "}
          <Link href={ROUTES.login} className="text-foreground font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthCard>
  );
}
