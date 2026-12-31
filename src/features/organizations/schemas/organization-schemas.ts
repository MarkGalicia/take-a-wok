import { z } from "zod";
import { organizationSlugSchema } from "@/lib/validation/slug";

export const onboardingSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(100, "Display name must be 100 characters or fewer."),
  organizationName: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(100, "Organization name must be 100 characters or fewer."),
  organizationSlug: organizationSlugSchema,
});

export const updateOrganizationSchema = z.object({
  organizationId: z.string().uuid("Invalid organization identifier."),
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(100, "Organization name must be 100 characters or fewer."),
  slug: organizationSlugSchema,
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
