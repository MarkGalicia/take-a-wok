"use server";

import { revalidatePath } from "next/cache";
import { AuthorizationError, requireUser } from "@/lib/auth/guards";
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
  updatePreferencesSchema,
  updateProfileSchema,
  type UpdatePreferencesInput,
  type UpdateProfileInput,
} from "../schemas/user-schemas";

export async function updateProfileAction(
  input: UpdateProfileInput
): Promise<ActionResult<{ displayName: string; avatarUrl: string | null }>> {
  try {
    const user = await requireUser({ redirectOnFailure: false });
    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return actionError("Please review the highlighted fields.", zodFieldErrors(parsed.error));
    }

    const avatarUrl = parsed.data.avatarUrl.length > 0 ? parsed.data.avatarUrl : null;
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: parsed.data.displayName,
        avatar_url: avatarUrl,
      })
      .eq("id", user.id);

    if (error) {
      logger.error("Failed to update profile", { userId: user.id, code: error.code });
      return actionError("Unable to save your profile right now.");
    }

    revalidatePath(ROUTES.dashboard);
    revalidatePath(ROUTES.account);

    return actionSuccess({
      displayName: parsed.data.displayName,
      avatarUrl,
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return actionError(error.message);
    }
    logger.error("Unexpected error updating profile", { error });
    return actionError("An unexpected error occurred.");
  }
}

export async function updatePreferencesAction(
  input: UpdatePreferencesInput
): Promise<ActionResult<UpdatePreferencesInput>> {
  try {
    const user = await requireUser({ redirectOnFailure: false });
    const parsed = updatePreferencesSchema.safeParse(input);
    if (!parsed.success) {
      return actionError("Please review your preference selections.", zodFieldErrors(parsed.error));
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("user_preferences").upsert(
      {
        user_id: user.id,
        theme: parsed.data.theme,
        timezone: parsed.data.timezone,
        locale: parsed.data.locale,
      },
      { onConflict: "user_id" }
    );

    if (error) {
      logger.error("Failed to update user preferences", { userId: user.id, code: error.code });
      return actionError("Unable to save preferences right now.");
    }

    revalidatePath(ROUTES.settings);

    return actionSuccess(parsed.data);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return actionError(error.message);
    }
    logger.error("Unexpected error updating preferences", { error });
    return actionError("An unexpected error occurred.");
  }
}
