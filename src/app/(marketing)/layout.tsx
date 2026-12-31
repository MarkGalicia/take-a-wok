import * as React from "react";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { getCurrentUser } from "@/lib/auth/guards";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="dark flex min-h-screen flex-col bg-[#050302] text-[#F7E3BA]">
      <MarketingHeader isAuthenticated={Boolean(user)} />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
