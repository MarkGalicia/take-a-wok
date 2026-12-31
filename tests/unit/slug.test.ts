import { describe, expect, it } from "vitest";
import { normalizeSlug, organizationSlugSchema } from "@/lib/validation/slug";

describe("slug validation and normalization", () => {
  it("normalizes names into clean lowercase slugs", () => {
    expect(normalizeSlug("Northwind Labs, Inc.")).toBe("northwind-labs-inc");
    expect(normalizeSlug("  --Alpha   Team--  ")).toBe("alpha-team");
  });

  it("accepts valid organization slugs", () => {
    expect(organizationSlugSchema.safeParse("northwind-labs").success).toBe(true);
    expect(organizationSlugSchema.safeParse("team-42").success).toBe(true);
  });

  it("rejects reserved, malformed, or overly short slugs", () => {
    expect(organizationSlugSchema.safeParse("admin").success).toBe(false);
    expect(organizationSlugSchema.safeParse("dashboard").success).toBe(false);
    expect(organizationSlugSchema.safeParse("ab").success).toBe(false);
    expect(organizationSlugSchema.safeParse("bad--slug").success).toBe(false);
    expect(organizationSlugSchema.safeParse("-leading").success).toBe(false);
    expect(organizationSlugSchema.safeParse("has spaces").success).toBe(false);
  });
});
