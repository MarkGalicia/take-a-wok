import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";
import { formatShortDate, getInitials } from "@/lib/utils/format";

describe("shared utilities", () => {
  it("merges Tailwind classes predictably", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("derives readable initials from display names or emails", () => {
    expect(getInitials("Alex Rivera")).toBe("AR");
    expect(getInitials("alex@example.com")).toBe("AL");
    expect(getInitials("")).toBe("U");
    expect(getInitials(null)).toBe("U");
  });

  it("formats valid ISO timestamps and handles invalid inputs safely", () => {
    expect(formatShortDate("2026-12-31T00:00:00.000Z")).toMatch(/2026/);
    expect(formatShortDate("not-a-date")).toBe("—");
    expect(formatShortDate(null)).toBe("—");
  });
});
