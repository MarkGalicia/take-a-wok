import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Set new password",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      description="Choose a strong password for your account."
      footer={
        <Link href={ROUTES.login} className="text-foreground font-medium hover:underline">
          Return to sign in
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
