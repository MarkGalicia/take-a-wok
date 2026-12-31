"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseEnv } from "@/lib/env/public";
import type { Database } from "@/types/database.types";

/**
 * Browser-safe Supabase client using the public publishable (or legacy anon) key.
 * All database access through this client is constrained by Supabase Row-Level Security.
 */
export function createSupabaseBrowserClient() {
  const { supabaseUrl, supabasePublicKey } = getPublicSupabaseEnv();

  return createBrowserClient<Database>(supabaseUrl, supabasePublicKey);
}
