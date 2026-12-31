"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants/routes";
import { resetPasswordAction } from "../actions/auth-actions";
import { resetPasswordSchema, type ResetPasswordInput } from "../schemas/auth-schemas";

export function ResetPasswordForm() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError(null);
    const result = await resetPasswordAction(values);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    router.push(result.data?.redirectTo ?? ROUTES.dashboard);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

      <FormField
        id="reset-password"
        label="New password"
        required
        description="Minimum 8 characters."
        error={errors.password?.message}
      >
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </FormField>

      <FormField
        id="reset-confirm-password"
        label="Confirm new password"
        required
        error={errors.confirmPassword?.message}
      >
        <Input
          id="reset-confirm-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </FormField>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Update password
      </Button>
    </form>
  );
}
