import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getServerAdminEnv } from "@/lib/env/server";
import type { Database } from "@/types/database.types";

/**
 * Administrative Supabase client using the service-role key.
 *
 * SECURITY:
 * - Bypasses Row-Level Security completely.
 * - Protected by `import "server-only"` so Next.js fails the build if imported by client code.
 * - Use only for verified background jobs, webhooks, or privileged server-side admin flows.
 */
export function createSupabaseAdminClient() {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerAdminEnv();

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
