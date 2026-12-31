import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/lib/config/site";
import { ROUTES } from "@/lib/constants/routes";

export interface MarketingHeaderProps {
  isAuthenticated?: boolean;
}

export function MarketingHeader({ isAuthenticated = false }: MarketingHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E8BE66]/15 bg-[#050302]/75 text-[#F7E3BA] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-6 lg:gap-8">
          <BrandLogo variant="cinema" />
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {siteConfig.marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-[0.12em] text-[#EED6A8]/75 uppercase transition-colors hover:text-[#FCF0CC]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isAuthenticated ? (
            <Link
              href={ROUTES.dashboard}
              className="inline-flex min-h-[38px] items-center rounded-full bg-[#E8BE66] px-4 text-xs font-semibold tracking-[0.06em] whitespace-nowrap text-[#080503] transition hover:bg-[#F5D383]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href={ROUTES.login}
                className="inline-flex min-h-[38px] items-center rounded-full px-3 text-xs font-medium whitespace-nowrap text-[#EED6A8]/85 transition hover:bg-[#E8BE66]/10 hover:text-[#FCF0CC] sm:px-4"
              >
                Sign in
              </Link>
              <Link
                href={ROUTES.signUp}
                className="inline-flex min-h-[38px] items-center rounded-full bg-[#E8BE66] px-4 text-xs font-semibold tracking-[0.04em] whitespace-nowrap text-[#080503] transition hover:bg-[#F5D383]"
              >
                Order Access
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
