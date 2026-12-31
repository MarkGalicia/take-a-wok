"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "@/components/layout/theme-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import type { ThemePreference } from "@/types/application";
import { updatePreferencesAction } from "../actions/user-actions";
import { updatePreferencesSchema, type UpdatePreferencesInput } from "../schemas/user-schemas";

const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Manila",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;

const COMMON_LOCALES = [
  { value: "en-US", label: "English (United States)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "de-DE", label: "Deutsch (Deutschland)" },
  { value: "fr-FR", label: "Français (France)" },
  { value: "es-ES", label: "Español (España)" },
  { value: "ja-JP", label: "日本語 (日本)" },
] as const;

export interface PreferencesFormProps {
  initialTheme: ThemePreference;
  initialTimezone: string;
  initialLocale: string;
}

export function PreferencesForm({
  initialTheme,
  initialTimezone,
  initialLocale,
}: PreferencesFormProps) {
  const { setTheme } = useTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePreferencesInput>({
    resolver: zodResolver(updatePreferencesSchema),
    defaultValues: {
      theme: initialTheme,
      timezone: initialTimezone,
      locale: initialLocale,
    },
  });

  const onSubmit = async (values: UpdatePreferencesInput) => {
    setServerError(null);
    setSavedMessage(null);
    const result = await updatePreferencesAction(values);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    setTheme(values.theme);
    setSavedMessage("Preferences saved.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {savedMessage ? <Alert variant="success">{savedMessage}</Alert> : null}

      <FormField id="pref-theme" label="Theme" error={errors.theme?.message}>
        <Select id="pref-theme" {...register("theme")}>
          <option value="system">System default</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </Select>
      </FormField>

      <FormField id="pref-timezone" label="Timezone" error={errors.timezone?.message}>
        <Select id="pref-timezone" {...register("timezone")}>
          {COMMON_TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField id="pref-locale" label="Locale" error={errors.locale?.message}>
        <Select id="pref-locale" {...register("locale")}>
          {COMMON_LOCALES.map((loc) => (
            <option key={loc.value} value={loc.value}>
              {loc.label}
            </option>
          ))}
        </Select>
      </FormField>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>
          Save preferences
        </Button>
      </div>
    </form>
  );
}
