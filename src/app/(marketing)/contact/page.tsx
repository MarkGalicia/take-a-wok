import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.name}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-28 pb-16 sm:px-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC]">
          Contact
        </h1>
        <p className="text-base text-[#EED6A8]/75">
          Replace this placeholder contact page with your support channels or a server-backed
          inquiry form once an email provider is configured.
        </p>
      </div>

      <Alert variant="info" title="No fake contact form">
        This starter intentionally omits a form that pretends to send messages before a real email
        or ticketing backend is wired.
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Support contact (placeholder)
          </CardTitle>
          <CardDescription>
            Update <code className="font-mono text-xs">siteConfig.supportEmail</code> in{" "}
            <code className="font-mono text-xs">src/lib/config/site.ts</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="text-foreground text-sm font-medium underline underline-offset-4"
          >
            {siteConfig.supportEmail}
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
