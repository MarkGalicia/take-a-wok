"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants/routes";
import type { ActionResult } from "@/lib/validation/action-result";
import { loginAction } from "../actions/auth-actions";
import { loginSchema, type LoginInput } from "../schemas/auth-schemas";

export interface LoginFormProps {
  nextPath?: string;
  initialError?: string;
  onSubmitAction?: (input: LoginInput) => Promise<ActionResult<{ redirectTo: string }>>;
}

export function LoginForm({
  nextPath,
  initialError,
  onSubmitAction = loginAction,
}: LoginFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(initialError ?? null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      next: nextPath,
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    const result = await onSubmitAction({ ...values, next: nextPath });

    if (!result.success) {
      setServerError(result.error);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages[0] && (field === "email" || field === "password")) {
            setError(field, { message: messages[0] });
          }
        }
      }
      return;
    }

    router.push(result.data?.redirectTo ?? ROUTES.dashboard);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? (
        <Alert variant="destructive" title="Sign in failed">
          {serverError}
        </Alert>
      ) : null}

      <FormField id="login-email" label="Email address" required error={errors.email?.message}>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </FormField>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-foreground text-sm font-medium">
            Password{" "}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </label>
          <Link
            href={ROUTES.forgotPassword}
            className="text-muted-foreground hover:text-foreground text-xs hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password?.message ? (
          <p role="alert" className="text-destructive text-xs font-medium">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
