"use server";

import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { getPublicAppEnv, isSupabaseConfigured } from "@/lib/env/public";
import { logger } from "@/lib/logging/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type ActionResult,
} from "@/lib/validation/action-result";
import { getSafeRedirectPath } from "@/lib/validation/redirect";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ResetPasswordInput,
  type SignUpInput,
} from "../schemas/auth-schemas";

function ensureSupabaseReady(): ActionResult<never> | null {
  if (!isSupabaseConfigured()) {
    return actionError(
      "Authentication is not configured yet. Add your Supabase environment variables in .env.local."
    );
  }
  return null;
}

export async function loginAction(
  input: LoginInput
): Promise<ActionResult<{ redirectTo: string }>> {
  const notReady = ensureSupabaseReady();
  if (notReady) {
    return notReady;
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("Please check the highlighted fields.", zodFieldErrors(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    logger.warn("Auth login failed", { code: error.code, status: error.status });
    return actionError("Invalid email or password.");
  }

  const redirectTo = getSafeRedirectPath(parsed.data.next, ROUTES.dashboard);
  return actionSuccess({ redirectTo });
}

export async function signUpAction(
  input: SignUpInput
): Promise<ActionResult<{ requiresEmailConfirmation: boolean; redirectTo?: string }>> {
  const notReady = ensureSupabaseReady();
  if (notReady) {
    return notReady;
  }

  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("Please check the highlighted fields.", zodFieldErrors(parsed.error));
  }

  const { appUrl } = getPublicAppEnv();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${appUrl}${ROUTES.authCallback}?next=${encodeURIComponent(ROUTES.onboarding)}`,
      data: {
        display_name: parsed.data.displayName,
      },
    },
  });

  if (error) {
    logger.warn("Auth sign-up failed", { code: error.code, status: error.status });
    return actionError(
      "Unable to complete registration right now. Check your details or try signing in."
    );
  }

  // If email confirmation is disabled in Supabase, a session is immediately issued.
  if (data.session) {
    return actionSuccess({
      requiresEmailConfirmation: false,
      redirectTo: ROUTES.onboarding,
    });
  }

  return actionSuccess({
    requiresEmailConfirmation: true,
  });
}

export async function forgotPasswordAction(
  input: ForgotPasswordInput
): Promise<ActionResult<{ message: string }>> {
  const notReady = ensureSupabaseReady();
  if (notReady) {
    return notReady;
  }

  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("Please enter a valid email address.", zodFieldErrors(parsed.error));
  }

  const { appUrl } = getPublicAppEnv();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl}${ROUTES.authCallback}?next=${encodeURIComponent(ROUTES.resetPassword)}`,
  });

  if (error) {
    // Log internally without disclosing whether the email exists.
    logger.warn("Password reset request failed", { code: error.code, status: error.status });
  }

  return actionSuccess({
    message: "If an account matches that email address, a password reset link has been sent.",
  });
}

export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult<{ redirectTo: string }>> {
  const notReady = ensureSupabaseReady();
  if (notReady) {
    return notReady;
  }

  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("Please check the highlighted fields.", zodFieldErrors(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return actionError("Your password reset session has expired. Please request a new link.");
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    logger.warn("Password update failed", { code: error.code, status: error.status });
    return actionError("Unable to update your password. Please try again.");
  }

  return actionSuccess({ redirectTo: ROUTES.dashboard });
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      logger.warn("Sign out error", { code: error.code });
    }
  }
  redirect(ROUTES.login);
}
