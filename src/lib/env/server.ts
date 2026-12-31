import "server-only";

import { z } from "zod";
import { parsePublicEnv, type PublicEnvConfig } from "./public";

const serverOnlyEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .trim()
    .min(1, "SUPABASE_SERVICE_ROLE_KEY is required for administrative Supabase operations"),
});

export interface ServerAdminEnvConfig extends PublicEnvConfig {
  supabaseServiceRoleKey: string;
}

type EnvInput = Record<string, string | undefined>;

export function parseServerAdminEnv(input: EnvInput): ServerAdminEnvConfig {
  const publicEnv = parsePublicEnv(input);
  const serverResult = serverOnlyEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: input.SUPABASE_SERVICE_ROLE_KEY,
  });

  if (!serverResult.success) {
    const details = serverResult.error.issues
      .map((issue) => `- ${issue.path.join(".") || "environment"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid server-only environment configuration:\n${details}`);
  }

  return {
    ...publicEnv,
    supabaseServiceRoleKey: serverResult.data.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export function getServerAdminEnv(): ServerAdminEnvConfig {
  return parseServerAdminEnv(process.env);
}

export function getDeploymentMetadata(): {
  environment: string;
  commitSha?: string;
} {
  return {
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
    commitSha: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
  };
}
