import { z } from "zod";

export const RESERVED_SLUGS = new Set([
  "about",
  "account",
  "admin",
  "api",
  "app",
  "auth",
  "billing",
  "blog",
  "contact",
  "dashboard",
  "docs",
  "forgot-password",
  "help",
  "login",
  "logout",
  "onboarding",
  "org",
  "organization",
  "pricing",
  "privacy",
  "reset-password",
  "root",
  "settings",
  "sign-up",
  "signup",
  "status",
  "support",
  "system",
  "terms",
  "www",
]);

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export const organizationSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug must be at least 3 characters.")
  .max(48, "Slug must be 48 characters or fewer.")
  .regex(
    SLUG_REGEX,
    "Slug can only contain lowercase letters, numbers, and single hyphens between words."
  )
  .refine((value) => !RESERVED_SLUGS.has(value), {
    message: "This slug is reserved. Please choose another one.",
  });
