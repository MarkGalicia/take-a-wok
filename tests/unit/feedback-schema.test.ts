import { describe, expect, it } from "vitest";
import { feedbackSubmissionSchema } from "@/lib/validation/feedback-schema";

describe("feedbackSubmissionSchema", () => {
  it("accepts a valid feedback submission and normalizes empty idea to null", () => {
    const parsed = feedbackSubmissionSchema.safeParse({
      visitor_name: "  Carlo  ",
      rating: 5,
      focus_area: "3D Menu Showcase",
      experience_note: "Smooth 3D card transitions on mobile!",
      improvement_idea: "   ",
      device_type: "mobile",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.visitor_name).toBe("Carlo");
      expect(parsed.data.improvement_idea).toBeNull();
    }
  });

  it("rejects out-of-range ratings and too-short experience notes", () => {
    const parsed = feedbackSubmissionSchema.safeParse({
      visitor_name: "Ana",
      rating: 6,
      focus_area: "Overall Idea",
      experience_note: "Ok",
      device_type: "desktop",
    });

    expect(parsed.success).toBe(false);
  });
});
