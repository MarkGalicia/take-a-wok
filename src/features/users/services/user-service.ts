import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserPreferences, UserProfile } from "@/types/application";

export async function getUserProfileById(userId: string): Promise<UserProfile | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return data ?? null;
}

export async function getUserPreferencesById(userId: string): Promise<UserPreferences | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return data ?? null;
}
