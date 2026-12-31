import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUser } from "@/lib/auth/guards";
import { ROUTES } from "@/lib/constants/routes";
import { getSafeRedirectPath } from "@/lib/validation/redirect";

export const metadata: Metadata = {
  title: "Sign in",
};

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed: "Your sign-in or confirmation link is invalid or has expired.",
  configuration_required:
    "Supabase environment variables are not configured yet. Update .env.local to sign in.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const safeNext = getSafeRedirectPath(params.next, ROUTES.dashboard);

  if (user) {
    redirect(safeNext);
  }

  const initialError = params.error ? ERROR_MESSAGES[params.error] : undefined;

  return (
    <AuthCard
      title="Sign in"
      description="Enter your email and password to access your workspace."
      footer={
        <>
          Need an account?{" "}
          <Link href={ROUTES.signUp} className="text-foreground font-medium hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <LoginForm nextPath={safeNext} initialError={initialError} />
    </AuthCard>
  );
}
