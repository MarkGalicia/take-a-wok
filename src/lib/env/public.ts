import { z } from "zod";

const optionalNonEmptyString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const publicAppEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string()
    .trim()
    .url("NEXT_PUBLIC_APP_URL must be a valid URL")
    .default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z
    .string()
    .trim()
    .min(1, "NEXT_PUBLIC_APP_NAME cannot be empty")
    .default("TAKE A WOK"),
});

export const publicSupabaseEnvSchema = z
  .object({
    NEXT_PUBLIC_SUPABASE_URL: z
      .string()
      .trim()
      .url("NEXT_PUBLIC_SUPABASE_URL must be a valid Supabase project URL"),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalNonEmptyString,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalNonEmptyString,
  })
  .superRefine((data, ctx) => {
    if (!data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && !data.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
        message:
          "Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (preferred) or NEXT_PUBLIC_SUPABASE_ANON_KEY (legacy fallback).",
      });
    }
  });

export interface PublicAppConfig {
  appUrl: string;
  appName: string;
}

export interface PublicSupabaseConfig {
  supabaseUrl: string;
  supabasePublicKey: string;
  keySource: "publishable" | "anon";
}

export interface PublicEnvConfig extends PublicAppConfig, PublicSupabaseConfig {}

type EnvInput = Record<string, string | undefined>;

function formatZodIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const key = issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${key}: ${issue.message}`;
    })
    .join("\n");
}

export function parsePublicAppEnv(input: EnvInput): PublicAppConfig {
  const result = publicAppEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL || undefined,
    NEXT_PUBLIC_APP_NAME: input.NEXT_PUBLIC_APP_NAME || undefined,
  });

  if (!result.success) {
    throw new Error(
      `Invalid public app environment configuration:\n${formatZodIssues(result.error)}`
    );
  }

  return {
    appUrl: result.data.NEXT_PUBLIC_APP_URL.replace(/\/+$/, ""),
    appName: result.data.NEXT_PUBLIC_APP_NAME,
  };
}

export function parsePublicSupabaseEnv(input: EnvInput): PublicSupabaseConfig {
  const result = publicSupabaseEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: input.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!result.success) {
    throw new Error(
      `Invalid Supabase public environment configuration:\n${formatZodIssues(result.error)}`
    );
  }

  const supabasePublicKey =
    result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? result.data.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  return {
    supabaseUrl: result.data.NEXT_PUBLIC_SUPABASE_URL,
    supabasePublicKey,
    keySource: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? "publishable" : "anon",
  };
}

export function parsePublicEnv(input: EnvInput): PublicEnvConfig {
  return {
    ...parsePublicAppEnv(input),
    ...parsePublicSupabaseEnv(input),
  };
}

/**
 * Reads public environment variables explicitly via static `process.env.*` accesses
 * so Next.js can inline them safely in client bundles.
 */
function readRuntimePublicEnv(): EnvInput {
  return {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getPublicAppEnv(): PublicAppConfig {
  return parsePublicAppEnv(readRuntimePublicEnv());
}

export function getPublicSupabaseEnv(): PublicSupabaseConfig {
  return parsePublicSupabaseEnv(readRuntimePublicEnv());
}

export function getPublicEnv(): PublicEnvConfig {
  return parsePublicEnv(readRuntimePublicEnv());
}

export function isSupabaseConfigured(input?: EnvInput): boolean {
  const source = input ?? readRuntimePublicEnv();
  return publicSupabaseEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: source.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }).success;
}
