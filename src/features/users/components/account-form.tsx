"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/validation/action-result";
import { updateProfileAction } from "../actions/user-actions";
import { updateProfileSchema, type UpdateProfileInput } from "../schemas/user-schemas";

export interface AccountFormProps {
  email: string;
  initialDisplayName: string;
  initialAvatarUrl: string;
  onSubmitAction?: (
    input: UpdateProfileInput
  ) => Promise<ActionResult<{ displayName: string; avatarUrl: string | null }>>;
}

export function AccountForm({
  email,
  initialDisplayName,
  initialAvatarUrl,
  onSubmitAction = updateProfileAction,
}: AccountFormProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      displayName: initialDisplayName,
      avatarUrl: initialAvatarUrl,
    },
  });

  const watchedName = useWatch({ control, name: "displayName" });
  const watchedAvatar = useWatch({ control, name: "avatarUrl" });

  const onSubmit = async (values: UpdateProfileInput) => {
    setServerError(null);
    setSavedMessage(null);
    const result = await onSubmitAction(values);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    setSavedMessage("Profile changes saved.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}
      {savedMessage ? <Alert variant="success">{savedMessage}</Alert> : null}

      <div className="flex items-center gap-4">
        <Avatar
          src={watchedAvatar || null}
          alt={watchedName || email}
          fallbackText={watchedName || email}
          size="lg"
        />
        <div className="text-sm">
          <p className="text-foreground font-medium">{watchedName || "Unnamed account"}</p>
          <p className="text-muted-foreground">{email}</p>
        </div>
      </div>

      <FormField
        id="account-display-name"
        label="Display name"
        required
        error={errors.displayName?.message}
      >
        <Input
          id="account-display-name"
          type="text"
          autoComplete="name"
          aria-invalid={Boolean(errors.displayName)}
          {...register("displayName")}
        />
      </FormField>

      <FormField
        id="account-email"
        label="Email address"
        description="Email changes are not enabled in the starter skeleton."
      >
        <Input id="account-email" type="email" value={email} readOnly disabled />
      </FormField>

      <FormField
        id="account-avatar-url"
        label="Avatar URL"
        description="Optional public image URL. File upload storage can be added in a future milestone."
        error={errors.avatarUrl?.message}
      >
        <Input
          id="account-avatar-url"
          type="url"
          placeholder="https://example.com/avatar.png"
          aria-invalid={Boolean(errors.avatarUrl)}
          {...register("avatarUrl")}
        />
      </FormField>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting} disabled={!isDirty && !savedMessage}>
          Save profile
        </Button>
      </div>
    </form>
  );
}
