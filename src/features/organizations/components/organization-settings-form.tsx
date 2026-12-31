"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { updateOrganizationAction } from "../actions/organization-actions";
import {
  updateOrganizationSchema,
  type UpdateOrganizationInput,
} from "../schemas/organization-schemas";

export interface OrganizationSettingsFormProps {
  organizationId: string;
  initialName: string;
  initialSlug: string;
  canEdit: boolean;
}

export function OrganizationSettingsForm({
  organizationId,
  initialName,
  initialSlug,
  canEdit,
}: OrganizationSettingsFormProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOrganizationInput>({
    resolver: zodResolver(updateOrganizationSchema),
    defaultValues: {
      organizationId,
      name: initialName,
      slug: initialSlug,
    },
  });

  const onSubmit = async (values: UpdateOrganizationInput) => {
    setServerError(null);
    setSavedMessage(null);
    const result = await updateOrganizationAction(values);

    if (!result.success) {
      setServerError(result.error);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages[0] && (field === "name" || field === "slug")) {
            setError(field, { message: messages[0] });
          }
        }
      }
      return;
    }

    setSavedMessage("Organization settings updated.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {savedMessage ? <Alert variant="success">{savedMessage}</Alert> : null}
      {!canEdit ? (
        <Alert variant="info">
          You have read-only access to organization settings. Only owners and admins can edit
          organization details.
        </Alert>
      ) : null}

      <input type="hidden" {...register("organizationId")} />

      <FormField id="org-name" label="Organization name" required error={errors.name?.message}>
        <Input
          id="org-name"
          type="text"
          disabled={!canEdit}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </FormField>

      <FormField
        id="org-slug"
        label="Organization slug"
        required
        description="Must be unique across the platform."
        error={errors.slug?.message}
      >
        <Input
          id="org-slug"
          type="text"
          disabled={!canEdit}
          aria-invalid={Boolean(errors.slug)}
          {...register("slug")}
        />
      </FormField>

      {canEdit ? (
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSubmitting}>
            Save organization
          </Button>
        </div>
      ) : null}
    </form>
  );
}
