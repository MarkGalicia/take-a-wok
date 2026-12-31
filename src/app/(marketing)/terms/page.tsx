import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Starter terms of service template for ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-28 pb-16 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC]">
        Terms of Service
      </h1>
      <Alert variant="warning" title="Template notice">
        Replace this starter placeholder with finalized terms reviewed by legal counsel prior to
        production launch.
      </Alert>
      <section className="text-muted-foreground space-y-2 text-sm leading-relaxed">
        <h2 className="text-foreground text-base font-semibold">1. Use of service</h2>
        <p>
          Access to authenticated workspaces in {siteConfig.name} requires an active account and
          compliance with applicable laws and organization policies.
        </p>
      </section>
      <section className="text-muted-foreground space-y-2 text-sm leading-relaxed">
        <h2 className="text-foreground text-base font-semibold">2. Account responsibility</h2>
        <p>
          Account holders are responsible for safeguarding credentials and maintaining accurate
          organization ownership and membership roles.
        </p>
      </section>
    </div>
  );
}
