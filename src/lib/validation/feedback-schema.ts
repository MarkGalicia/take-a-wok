import { z } from "zod";

export const FOCUS_AREAS = [
  "3D Cooking Scroll",
  "3D Menu Showcase",
  "Mobile Experience",
  "Food & Pricing",
  "Overall Idea",
] as const;

export const DEVICE_TYPES = ["mobile", "desktop", "tablet"] as const;

export const feedbackSubmissionSchema = z.object({
  visitor_name: z
    .string()
    .trim()
    .min(1, "Please enter your name or nickname.")
    .max(80, "Name must be 80 characters or fewer."),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Please pick a rating from 1 to 5.")
    .max(5, "Please pick a rating from 1 to 5."),
  focus_area: z.enum(FOCUS_AREAS),
  experience_note: z
    .string()
    .trim()
    .min(5, "Share a quick note (at least 5 characters) about your experience.")
    .max(600, "Experience note must be 600 characters or fewer."),
  improvement_idea: z
    .string()
    .trim()
    .max(600, "Improvement idea must be 600 characters or fewer.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  device_type: z.enum(DEVICE_TYPES).default("mobile"),
});

export type FeedbackFocusArea = (typeof FOCUS_AREAS)[number];
export type FeedbackDeviceType = (typeof DEVICE_TYPES)[number];
export type FeedbackSubmissionInput = z.infer<typeof feedbackSubmissionSchema>;

export interface FeedbackEntry {
  id: string;
  visitor_name: string;
  rating: number;
  focus_area: FeedbackFocusArea;
  experience_note: string;
  improvement_idea: string | null;
  device_type: FeedbackDeviceType;
  created_at: string;
}
