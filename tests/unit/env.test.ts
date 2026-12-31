import { describe, expect, it } from "vitest";
import {
  isSupabaseConfigured,
  parsePublicAppEnv,
  parsePublicEnv,
  parsePublicSupabaseEnv,
} from "@/lib/env/public";

describe("public environment validation", () => {
  it("applies safe defaults for app URL and name", () => {
    const config = parsePublicAppEnv({});
    expect(config.appUrl).toBe("http://localhost:3000");
    expect(config.appName).toBe("TAKE A WOK");
  });

  it("strips trailing slashes from NEXT_PUBLIC_APP_URL", () => {
    const config = parsePublicAppEnv({
      NEXT_PUBLIC_APP_URL: "https://app.example.com///",
      NEXT_PUBLIC_APP_NAME: "Acme",
    });
    expect(config.appUrl).toBe("https://app.example.com");
    expect(config.appName).toBe("Acme");
  });

  it("prefers NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY when both keys are set", () => {
    const config = parsePublicSupabaseEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "legacy_anon_key",
    });

    expect(config.supabasePublicKey).toBe("sb_publishable_123");
    expect(config.keySource).toBe("publishable");
  });

  it("supports legacy NEXT_PUBLIC_SUPABASE_ANON_KEY fallback", () => {
    const config = parsePublicSupabaseEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "legacy_anon_key",
    });

    expect(config.supabasePublicKey).toBe("legacy_anon_key");
    expect(config.keySource).toBe("anon");
  });

  it("throws a clear error when required Supabase keys are missing", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      })
    ).toThrow(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  });

  it("reports Supabase configuration status without throwing", () => {
    expect(isSupabaseConfigured({})).toBe(false);
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_abc",
      })
    ).toBe(true);
  });
});
