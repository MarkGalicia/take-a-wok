import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${siteConfig.name} and its engineering principles.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-28 pb-16 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC]">
        About {siteConfig.name}
      </h1>
      <p className="text-base leading-relaxed text-[#EED6A8]/75">
        This page is a restrained placeholder for your company story, mission, and team details.
        Update this content in{" "}
        <code className="font-mono text-xs text-[#E8BE66]">src/app/(marketing)/about/page.tsx</code>{" "}
        before launching to customers.
      </p>
      <section className="space-y-3 border-t border-[#E8BE66]/15 pt-6">
        <h2 className="font-display text-lg font-bold text-[#FCF0CC]">Craft &amp; principles</h2>
        <p className="text-sm leading-relaxed text-[#EED6A8]/72">
          Built around heat, timing, and precision — combining a continuous 3D culinary storytelling
          frontend with authenticated server-backed infrastructure so the brand scales cleanly.
        </p>
      </section>
    </div>
  );
}
