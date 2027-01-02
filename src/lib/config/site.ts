import { getPublicAppEnv } from "@/lib/env/public";

export interface NavItem {
  label: string;
  href: string;
}

const appEnv = getPublicAppEnv();

/**
 * Centralized product branding and navigation configuration.
 * Update this single file to rebrand the application.
 */
export const siteConfig = {
  name: appEnv.appName,
  shortName: "TAKE A WOK",
  url: appEnv.appUrl,
  description:
    "Crafted in flame at 420°C — golden oil spirals, hand-tossed carbon steel, and signature Wok Hei fried rice.",
  supportEmail: "hello@takeawok.com",
  serviceName: "take-a-wok",
  marketingNav: [
    { label: "Story", href: "/#story" },
    { label: "3D Menu", href: "/#flavors" },
    { label: "Lantern Lane", href: "/#menuBoard" },
    { label: "Feast", href: "/#range" },
    { label: "Feedback", href: "/#feedback" },
  ] satisfies NavItem[],
  legalNav: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ] satisfies NavItem[],
} as const;
