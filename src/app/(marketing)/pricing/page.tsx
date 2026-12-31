import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Starter pricing page layout ready to connect to a billing provider.",
};

const PLACEHOLDER_PLANS = [
  {
    name: "Starter",
    badge: "Placeholder",
    price: "TBD",
    description: "Template tier for individuals or early evaluation.",
    features: [
      "Single workspace",
      "Email & password authentication",
      "Account & preference settings",
    ],
  },
  {
    name: "Team",
    badge: "Placeholder",
    price: "TBD",
    description: "Template tier for growing teams with role-based permissions.",
    features: [
      "Multi-member organization roles",
      "Priority support placeholder",
      "Entitlement & usage metering ready",
    ],
  },
  {
    name: "Enterprise",
    badge: "Placeholder",
    price: "Custom",
    description: "Template tier for organizations with custom compliance requirements.",
    features: [
      "Dedicated onboarding",
      "Custom security review",
      "Audit logs & SSO extension points",
    ],
  },
] as const;

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pt-28 pb-16 sm:px-6">
      <div className="max-w-2xl space-y-3">
        <h1 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC]">
          Pricing
        </h1>
        <p className="text-base text-[#EED6A8]/75">
          Neutral starter tiers structured for future billing integration. Replace plan names,
          pricing, and entitlements once your billing provider is configured.
        </p>
      </div>

      <Alert variant="info" title="Billing is not connected in this starter phase">
        No payment processor is wired yet. Domain extension types for plans, subscriptions, and
        entitlements live in <code className="font-mono text-xs">src/types/application.ts</code>.
      </Alert>

      <div className="grid gap-6 md:grid-cols-3">
        {PLACEHOLDER_PLANS.map((plan) => (
          <Card key={plan.name} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{plan.name}</CardTitle>
                <Badge variant="outline">{plan.badge}</Badge>
              </div>
              <CardDescription>{plan.description}</CardDescription>
              <p className="text-foreground pt-3 text-2xl font-semibold">{plan.price}</p>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="text-muted-foreground space-y-2 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="text-foreground mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Link
                href={ROUTES.signUp}
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Get started
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
