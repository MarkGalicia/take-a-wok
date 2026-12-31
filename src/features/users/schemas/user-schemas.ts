import { z } from "zod";

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(100, "Display name must be 100 characters or fewer."),
  avatarUrl: z
    .string()
    .trim()
    .max(2048, "Avatar URL is too long.")
    .refine(
      (value) => {
        if (!value) {
          return true;
        }
        try {
          const parsed = new URL(value);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Avatar URL must be a valid http(s) URL." }
    ),
});

export const updatePreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  timezone: z.string().trim().min(1, "Select a timezone.").max(100, "Timezone value is too long."),
  locale: z.string().trim().min(2, "Select a locale.").max(35, "Locale value is too long."),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
