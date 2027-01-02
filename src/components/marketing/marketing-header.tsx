import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/lib/config/site";
import { ROUTES } from "@/lib/constants/routes";

export interface MarketingHeaderProps {
  isAuthenticated?: boolean;
}

export function MarketingHeader({ isAuthenticated = false }: MarketingHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#E8BE66]/15 bg-[#060403]/95 text-[#F7E3BA]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 lg:gap-8">
          <BrandLogo variant="cinema" />
          <nav aria-label="Primary" className="hidden items-center gap-4 md:flex lg:gap-6">
            {siteConfig.marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-[0.12em] whitespace-nowrap text-[#EED6A8]/75 uppercase transition-colors hover:text-[#FCF0CC]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isAuthenticated ? (
            <Link
              href={ROUTES.dashboard}
              className="inline-flex min-h-[34px] items-center rounded-full bg-[#E8BE66] px-3 text-[11px] font-semibold tracking-[0.05em] whitespace-nowrap text-[#080503] transition hover:bg-[#F5D383] sm:min-h-[38px] sm:px-4 sm:text-xs"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href={ROUTES.login}
                className="inline-flex min-h-[34px] items-center rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-[#EED6A8]/85 transition hover:bg-[#E8BE66]/10 hover:text-[#FCF0CC] sm:min-h-[38px] sm:px-4 sm:text-xs"
              >
                Sign in
              </Link>
              <Link
                href="/#menuBoard"
                className="inline-flex min-h-[34px] items-center rounded-full border border-[#FFD48C]/45 bg-gradient-to-r from-[#C8321B] to-[#961608] px-3 text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap text-[#FFF9EF] shadow-[0_6px_18px_rgba(150,22,8,0.45)] transition hover:from-[#D63920] hover:to-[#A81C0C] sm:min-h-[38px] sm:px-4 sm:text-xs"
              >
                Order Menu
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
