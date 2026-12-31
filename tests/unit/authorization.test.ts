import { describe, expect, it } from "vitest";
import { hasRequiredRole, isOrganizationRole } from "@/lib/constants/roles";

describe("organization role authorization helpers", () => {
  it("enforces the owner > admin > member hierarchy", () => {
    expect(hasRequiredRole("owner", "owner")).toBe(true);
    expect(hasRequiredRole("owner", "admin")).toBe(true);
    expect(hasRequiredRole("owner", "member")).toBe(true);

    expect(hasRequiredRole("admin", "owner")).toBe(false);
    expect(hasRequiredRole("admin", "admin")).toBe(true);
    expect(hasRequiredRole("admin", "member")).toBe(true);

    expect(hasRequiredRole("member", "owner")).toBe(false);
    expect(hasRequiredRole("member", "admin")).toBe(false);
    expect(hasRequiredRole("member", "member")).toBe(true);
  });

  it("validates recognized organization roles", () => {
    expect(isOrganizationRole("owner")).toBe(true);
    expect(isOrganizationRole("admin")).toBe(true);
    expect(isOrganizationRole("member")).toBe(true);
    expect(isOrganizationRole("superadmin")).toBe(false);
  });
});
