import type { Metadata } from "next";
import { MarketingHeader } from "@/components/marketing/marketing-header";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#070504] text-[#fff8ec]">
      <MarketingHeader />
      <main className="flex-1 pt-[var(--taw-nav-h,72px)]">{children}</main>
    </div>
  );
}
