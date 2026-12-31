import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Starter privacy policy template for ${siteConfig.name}.`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-28 pb-16 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC]">
        Privacy Policy
      </h1>
      <Alert variant="warning" title="Template notice">
        Replace this starter placeholder with legal documentation reviewed for your jurisdiction and
        data processing practices before launch.
      </Alert>
      <section className="text-muted-foreground space-y-2 text-sm leading-relaxed">
        <h2 className="text-foreground text-base font-semibold">1. Account data</h2>
        <p>
          {siteConfig.name} stores account profile information (email address, display name,
          optional avatar URL), user preferences, and organization membership records required to
          operate authenticated workspaces.
        </p>
      </section>
      <section className="text-muted-foreground space-y-2 text-sm leading-relaxed">
        <h2 className="text-foreground text-base font-semibold">2. Security & access</h2>
        <p>
          Workspace data is isolated using database Row-Level Security and authenticated HTTP-only
          session cookies managed via Supabase SSR.
        </p>
      </section>
    </div>
  );
}
