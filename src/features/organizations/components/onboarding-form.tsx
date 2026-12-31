"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants/routes";
import { normalizeSlug } from "@/lib/validation/slug";
import { completeOnboardingAction } from "../actions/organization-actions";
import { onboardingSchema, type OnboardingInput } from "../schemas/organization-schemas";

export interface OnboardingFormProps {
  initialDisplayName: string;
}

export function OnboardingForm({ initialDisplayName }: OnboardingFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      displayName: initialDisplayName,
      organizationName: "",
      organizationSlug: "",
    },
  });

  const orgNameField = register("organizationName");
  const orgSlugField = register("organizationSlug");

  const onSubmit = async (values: OnboardingInput) => {
    setServerError(null);
    const result = await completeOnboardingAction(values);

    if (!result.success) {
      setServerError(result.error);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (
            messages[0] &&
            (field === "displayName" ||
              field === "organizationName" ||
              field === "organizationSlug")
          ) {
            setError(field, { message: messages[0] });
          }
        }
      }
      return;
    }

    router.push(result.data?.redirectTo ?? ROUTES.dashboard);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

      <FormField
        id="onboarding-display-name"
        label="Your display name"
        required
        error={errors.displayName?.message}
      >
        <Input
          id="onboarding-display-name"
          type="text"
          placeholder="Alex Rivera"
          aria-invalid={Boolean(errors.displayName)}
          {...register("displayName")}
        />
      </FormField>

      <FormField
        id="onboarding-org-name"
        label="Organization name"
        required
        description="The workspace or team name you are setting up."
        error={errors.organizationName?.message}
      >
        <Input
          id="onboarding-org-name"
          type="text"
          placeholder="Northwind Labs"
          aria-invalid={Boolean(errors.organizationName)}
          {...orgNameField}
          onChange={(event) => {
            orgNameField.onChange(event);
            if (!slugManuallyEdited) {
              setValue("organizationSlug", normalizeSlug(event.target.value), {
                shouldValidate: false,
              });
            }
          }}
        />
      </FormField>

      <FormField
        id="onboarding-org-slug"
        label="Organization slug"
        required
        description="Lowercase letters, numbers, and hyphens only (3–48 characters)."
        error={errors.organizationSlug?.message}
      >
        <Input
          id="onboarding-org-slug"
          type="text"
          placeholder="northwind-labs"
          aria-invalid={Boolean(errors.organizationSlug)}
          {...orgSlugField}
          onChange={(event) => {
            setSlugManuallyEdited(true);
            orgSlugField.onChange(event);
          }}
        />
      </FormField>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Create workspace and continue
      </Button>
    </form>
  );
}
