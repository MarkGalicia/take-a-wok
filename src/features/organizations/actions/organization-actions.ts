"use server";

import { revalidatePath } from "next/cache";
import { AuthorizationError, requireOrganizationRole, requireUser } from "@/lib/auth/guards";
import { ROUTES } from "@/lib/constants/routes";
import { logger } from "@/lib/logging/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type ActionResult,
} from "@/lib/validation/action-result";
import {
  onboardingSchema,
  updateOrganizationSchema,
  type OnboardingInput,
  type UpdateOrganizationInput,
} from "../schemas/organization-schemas";

export async function completeOnboardingAction(
  input: OnboardingInput
): Promise<ActionResult<{ organizationId: string; slug: string; redirectTo: string }>> {
  try {
    const user = await requireUser({ redirectOnFailure: false });
    const parsed = onboardingSchema.safeParse(input);
    if (!parsed.success) {
      return actionError("Please review the highlighted fields.", zodFieldErrors(parsed.error));
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("complete_onboarding", {
      p_display_name: parsed.data.displayName,
      p_organization_name: parsed.data.organizationName,
      p_organization_slug: parsed.data.organizationSlug,
    });

    if (error) {
      if (error.code === "23505") {
        return actionError("That organization slug is already taken.", {
          organizationSlug: ["This slug is already in use. Choose a different one."],
        });
      }

      logger.error("Onboarding RPC failed", { userId: user.id, code: error.code });
      return actionError("Unable to complete onboarding right now. Please try again.");
    }

    revalidatePath(ROUTES.onboarding);
    revalidatePath(ROUTES.dashboard);

    return actionSuccess({
      organizationId: data.organization_id,
      slug: data.slug,
      redirectTo: ROUTES.dashboard,
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return actionError(error.message);
    }
    logger.error("Unexpected onboarding error", { error });
    return actionError("An unexpected error occurred during onboarding.");
  }
}

export async function updateOrganizationAction(
  input: UpdateOrganizationInput
): Promise<ActionResult<{ name: string; slug: string }>> {
  try {
    const parsed = updateOrganizationSchema.safeParse(input);
    if (!parsed.success) {
      return actionError("Please review the highlighted fields.", zodFieldErrors(parsed.error));
    }

    const { user } = await requireOrganizationRole(parsed.data.organizationId, "admin");
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("organizations")
      .update({
        name: parsed.data.name,
        slug: parsed.data.slug,
      })
      .eq("id", parsed.data.organizationId);

    if (error) {
      if (error.code === "23505") {
        return actionError("That organization slug is already taken.", {
          slug: ["This slug is already in use. Choose a different one."],
        });
      }

      logger.error("Failed to update organization", {
        userId: user.id,
        organizationId: parsed.data.organizationId,
        code: error.code,
      });
      return actionError("Unable to update organization settings right now.");
    }

    revalidatePath(ROUTES.dashboard);
    revalidatePath(ROUTES.organization);

    return actionSuccess({
      name: parsed.data.name,
      slug: parsed.data.slug,
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return actionError(error.message);
    }
    logger.error("Unexpected error updating organization", { error });
    return actionError("An unexpected error occurred.");
  }
}
