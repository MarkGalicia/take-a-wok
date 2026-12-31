import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export interface BrandLogoProps {
  href?: string;
  className?: string;
  variant?: "default" | "cinema";
}

export function BrandLogo({ href = ROUTES.home, className, variant = "default" }: BrandLogoProps) {
  const isCinema = variant === "cinema";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-90 sm:gap-2.5",
        isCinema ? "text-[#F7E3BA]" : "text-foreground",
        className
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border sm:h-7 sm:w-7",
          isCinema
            ? "border-[#E8BE66]/70 bg-[#080503] shadow-[0_0_12px_rgba(232,190,102,0.22)]"
            : "border-[#E8BE66]/60 bg-[#080503]"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="#E8BE66" strokeWidth="1.6" strokeOpacity="0.9" />
          <path
            d="M6.5 13.5c1.8 2.8 4.4 4.2 5.5 4.2s3.7-1.4 5.5-4.2"
            stroke="#FCF0CC"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M9.8 9.2c0-1.6 2.2-2.6 2.2-4 0 1.4 2.2 2.4 2.2 4a2.2 2.2 0 1 1-4.4 0Z"
            fill="#E8BE66"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-display text-[11.5px] font-bold tracking-[0.11em] uppercase sm:text-[15px] sm:tracking-[0.14em]",
          isCinema
            ? "bg-gradient-to-b from-[#FCF3D9] via-[#E8BE66] to-[#C88E32] bg-clip-text text-transparent"
            : "text-foreground"
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
