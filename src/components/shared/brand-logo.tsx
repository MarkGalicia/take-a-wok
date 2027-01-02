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
        "group inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-opacity hover:opacity-95 sm:gap-2.5",
        isCinema ? "text-[#FFF6E3]" : "text-foreground",
        className
      )}
    >
      <span
        className={cn(
          "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border sm:h-9 sm:w-9",
          isCinema
            ? "border-[#E8BE66]/80 bg-gradient-to-b from-[#1E130B] to-[#080503] shadow-[0_0_16px_rgba(255,132,36,0.32)]"
            : "border-[#E8BE66]/70 bg-[#0A0705]"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none">
          <defs>
            <linearGradient
              id="tawFlameGrad"
              x1="16"
              y1="4"
              x2="16"
              y2="21"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFF2B2" />
              <stop offset="48%" stopColor="#FF9E2C" />
              <stop offset="100%" stopColor="#D63616" />
            </linearGradient>
            <linearGradient
              id="tawWokGold"
              x1="6"
              y1="20"
              x2="26"
              y2="26"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FCE7B0" />
              <stop offset="50%" stopColor="#E8BE66" />
              <stop offset="100%" stopColor="#9A681D" />
            </linearGradient>
          </defs>
          <path
            d="M16 4.5c2.2 3.1 4.9 5.5 4.9 9.1a4.9 4.9 0 1 1-9.8 0c0-1.9.8-3.5 1.8-5.1.1 1.7 1.1 2.7 2.1 2.9-.5-2.3.1-4.8 1-6.9Z"
            fill="url(#tawFlameGrad)"
          />
          <path
            d="M6.5 19.8h19c-.9 3.6-4.7 6.2-9.5 6.2s-8.6-2.6-9.5-6.2Z"
            fill="url(#tawWokGold)"
          />
          <path d="M24.2 19.8 28.5 17.5" stroke="#F4CE7C" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      </span>
      <span
        className={cn(
          "font-display text-sm font-bold tracking-[0.14em] uppercase sm:text-base",
          isCinema
            ? "bg-gradient-to-b from-[#FFF7E2] via-[#F2CA74] to-[#BD8328] bg-clip-text text-transparent"
            : "text-foreground"
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
