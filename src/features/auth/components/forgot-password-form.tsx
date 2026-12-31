"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction } from "../actions/auth-actions";
import { forgotPasswordSchema, type ForgotPasswordInput } from "../schemas/auth-schemas";

export function ForgotPasswordForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setServerError(null);
    setSuccessMessage(null);
    const result = await forgotPasswordAction(values);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    setSuccessMessage(
      result.data?.message ??
        "If an account matches that email address, a password reset link has been sent."
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {successMessage ? (
        <Alert variant="success" title="Request received">
          {successMessage}
        </Alert>
      ) : null}

      <FormField id="forgot-email" label="Email address" required error={errors.email?.message}>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </FormField>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Send reset link
      </Button>
    </form>
  );
}
