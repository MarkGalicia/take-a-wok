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
import type { ActionResult } from "@/lib/validation/action-result";
import { signUpAction } from "../actions/auth-actions";
import { signUpSchema, type SignUpInput } from "../schemas/auth-schemas";

export interface SignUpFormProps {
  onSubmitAction?: (
    input: SignUpInput
  ) => Promise<ActionResult<{ requiresEmailConfirmation: boolean; redirectTo?: string }>>;
}

export function SignUpForm({ onSubmitAction = signUpAction }: SignUpFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = React.useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: SignUpInput) => {
    setServerError(null);
    const result = await onSubmitAction(values);

    if (!result.success) {
      setServerError(result.error);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (
            messages[0] &&
            (field === "displayName" ||
              field === "email" ||
              field === "password" ||
              field === "confirmPassword")
          ) {
            setError(field, { message: messages[0] });
          }
        }
      }
      return;
    }

    if (result.data?.requiresEmailConfirmation) {
      setConfirmationSent(true);
      return;
    }

    router.push(result.data?.redirectTo ?? ROUTES.onboarding);
    router.refresh();
  };

  if (confirmationSent) {
    return (
      <Alert variant="success" title="Check your email">
        We sent a confirmation link to your email address. Follow the link to verify your account
        and continue to workspace setup.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? (
        <Alert variant="destructive" title="Registration failed">
          {serverError}
        </Alert>
      ) : null}

      <FormField
        id="signup-display-name"
        label="Display name"
        required
        error={errors.displayName?.message}
      >
        <Input
          id="signup-display-name"
          type="text"
          autoComplete="name"
          placeholder="Alex Rivera"
          aria-invalid={Boolean(errors.displayName)}
          {...register("displayName")}
        />
      </FormField>

      <FormField id="signup-email" label="Email address" required error={errors.email?.message}>
        <Input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </FormField>

      <FormField
        id="signup-password"
        label="Password"
        required
        description="Minimum 8 characters."
        error={errors.password?.message}
      >
        <Input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </FormField>

      <FormField
        id="signup-confirm-password"
        label="Confirm password"
        required
        error={errors.confirmPassword?.message}
      >
        <Input
          id="signup-confirm-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </FormField>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Create account
      </Button>
    </form>
  );
}
