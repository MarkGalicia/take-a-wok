import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/lib/config/site";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E8BE66]/15 bg-[#050302] text-[#F7E3BA]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm space-y-3">
            <BrandLogo variant="cinema" />
            <p className="text-sm leading-relaxed text-[#EED6A8]/65">{siteConfig.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                Explore
              </p>
              <ul className="space-y-2 text-[#EED6A8]/70">
                {siteConfig.marketingNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#FCF0CC]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                Legal
              </p>
              <ul className="space-y-2 text-[#EED6A8]/70">
                {siteConfig.legalNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#FCF0CC]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E8BE66]/10 pt-6 text-xs text-[#EED6A8]/50">
          © {year} {siteConfig.name}. Crafted in flame.
        </div>
      </div>
    </footer>
  );
}
