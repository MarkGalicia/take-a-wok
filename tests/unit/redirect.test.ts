import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/lib/validation/redirect";

describe("safe redirect helper", () => {
  it("allows internal relative paths with query strings and hashes", () => {
    expect(getSafeRedirectPath("/dashboard/account")).toBe("/dashboard/account");
    expect(getSafeRedirectPath("/dashboard/settings?tab=theme#top")).toBe(
      "/dashboard/settings?tab=theme#top"
    );
  });

  it("falls back for external, protocol-relative, and malformed destinations", () => {
    expect(getSafeRedirectPath("https://evil.example/phish")).toBe("/dashboard");
    expect(getSafeRedirectPath("//evil.example/phish")).toBe("/dashboard");
    expect(getSafeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("javascript:alert(1)")).toBe("/dashboard");
    expect(getSafeRedirectPath(undefined, "/onboarding")).toBe("/onboarding");
    expect(getSafeRedirectPath("", "/onboarding")).toBe("/onboarding");
  });
});
