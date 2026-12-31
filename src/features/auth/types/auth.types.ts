export type OAuthProviderId = "github" | "google";

/**
 * Extension point for future OAuth providers.
 * Providers should only be enabled here once credentials and callback URLs
 * are configured in the connected Supabase project.
 */
export interface OAuthProviderConfig {
  id: OAuthProviderId;
  label: string;
  enabled: boolean;
}

export const CONFIGURED_OAUTH_PROVIDERS: readonly OAuthProviderConfig[] = [];
