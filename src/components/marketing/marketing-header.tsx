"use client";

import * as React from "react";
import Link from "next/link";
import { Flame, Menu, X } from "lucide-react";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import "./marketing-header.css";

export interface MarketingHeaderProps {
  isAuthenticated?: boolean;
}

const LEFT_NAV = [
  { id: "story", label: "Story", href: "/#story" },
  { id: "flavors", label: "3D Menu", href: "/#flavors" },
  { id: "menuBoard", label: "Lantern Lane", href: "/#menuBoard" },
] as const;

const RIGHT_NAV = [
  { id: "range", label: "Feast", href: "/#range" },
  { id: "feedback", label: "Feedback", href: "/#feedback" },
] as const;

const ALL_SECTIONS = ["story", "flavors", "menuBoard", "range", "feedback"] as const;

function BrassLatticeOrnament({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 54 52" className={cn("taw-nav-lattice", side)} fill="none" aria-hidden="true">
      <path
        d="M2 4h32v10H14v8h14v8H14v8h20v10H2V4Z"
        stroke="#E8BE66"
        strokeWidth="1.5"
        strokeOpacity="0.82"
      />
      <path d="M8 10h20v2H10v28h18v2H8V10Zm10 14h24v4H18v-4Z" fill="#E8BE66" fillOpacity="0.24" />
      <rect x="20" y="18" width="12" height="16" stroke="#F4CE7C" strokeWidth="1.2" />
    </svg>
  );
}

export function MarketingHeader({ isAuthenticated = false }: MarketingHeaderProps) {
  const [activeId, setActiveId] = React.useState<string>("story");
  const [scrolled, setScrolled] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    let rafId = 0;

    const sync = () => {
      rafId = 0;
      setScrolled(window.scrollY > 24);
      const triggerY = window.innerHeight * 0.36;
      let current: string = "story";
      for (const id of ALL_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className={cn("taw-nav-header", scrolled && "scrolled")}>
        <BrassLatticeOrnament side="left" />
        <BrassLatticeOrnament side="right" />

        <div className="taw-nav-inner">
          {/* Mobile Left: Menu Trigger */}
          <div className="taw-nav-mob-left">
            <button
              type="button"
              className="taw-mob-menu-btn"
              aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={drawerOpen}
              aria-controls="taw-mobile-nav-drawer"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Desktop Left Wing (Full-Span Balanced Cinzel Display Serif) */}
          <nav aria-label="Primary left" className="taw-nav-wing">
            {LEFT_NAV.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 ? (
                  <span className="taw-nav-diamond" aria-hidden="true">
                    ✦
                  </span>
                ) : null}
                <Link
                  href={item.href}
                  className={cn("taw-nav-link", activeId === item.id && "active")}
                >
                  {item.label}
                </Link>
              </React.Fragment>
            ))}
          </nav>

          {/* Center Sculpted 24K Gold Lantern Pavilion Flame Medallion */}
          <Link href={ROUTES.home} className="taw-crest-link" aria-label="TAKE A WOK — Home">
            <svg viewBox="0 0 140 22" className="taw-crest-roof" fill="none" aria-hidden="true">
              <defs>
                <linearGradient
                  id="tawRoofGold"
                  x1="0"
                  y1="0"
                  x2="140"
                  y2="22"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#A97422" />
                  <stop offset="30%" stopColor="#F8DC94" />
                  <stop offset="50%" stopColor="#FFF4D2" />
                  <stop offset="70%" stopColor="#E8BE66" />
                  <stop offset="100%" stopColor="#9A661A" />
                </linearGradient>
              </defs>
              <path
                d="M4 17C24 14 44 6 70 2c26 4 46 12 66 15l-4 4c-20-2-39-7-62-10-23 3-42 8-62 10l-4-4Z"
                fill="url(#tawRoofGold)"
              />
            </svg>

            <span className="taw-crest-flame-wrap" aria-hidden="true">
              <svg viewBox="0 0 36 28" className="taw-crest-flame" fill="none">
                <defs>
                  <linearGradient
                    id="tawCrestFlame"
                    x1="18"
                    y1="2"
                    x2="18"
                    y2="21"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#FFF7C8" />
                    <stop offset="45%" stopColor="#FFA52F" />
                    <stop offset="100%" stopColor="#CF2E12" />
                  </linearGradient>
                  <linearGradient
                    id="tawCrestWok"
                    x1="6"
                    y1="20"
                    x2="30"
                    y2="26"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#FFE8AE" />
                    <stop offset="50%" stopColor="#E8BE66" />
                    <stop offset="100%" stopColor="#9A661A" />
                  </linearGradient>
                </defs>
                <path
                  d="M18 2c2.8 3.6 6.4 6.2 6.4 10.6 0 3.7-2.9 6.6-6.4 6.6s-6.4-2.9-6.4-6.6c0-2.4 1-4.5 2.4-6.5.2 2.2 1.5 3.4 2.7 3.7-.7-2.9.2-5.4 1.3-7.8Z"
                  fill="url(#tawCrestFlame)"
                />
                <path
                  d="M7 20.5h22c-1.1 3.7-5.4 6.2-11 6.2s-9.9-2.5-11-6.2Z"
                  fill="url(#tawCrestWok)"
                />
                <path
                  d="M27.2 20.5 33 17.6"
                  stroke="#F8D88A"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            <span className="taw-crest-word-top">TAKE A</span>
            <span className="taw-crest-word-bot">WOK</span>
          </Link>

          {/* Desktop Right Wing (Full-Span Balanced Serif + Blazing Ember Order CTA) */}
          <nav aria-label="Primary right" className="taw-nav-wing">
            {RIGHT_NAV.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 ? (
                  <span className="taw-nav-diamond" aria-hidden="true">
                    ✦
                  </span>
                ) : null}
                <Link
                  href={item.href}
                  className={cn("taw-nav-link", activeId === item.id && "active")}
                >
                  {item.label}
                </Link>
              </React.Fragment>
            ))}

            <span className="taw-nav-diamond" aria-hidden="true">
              ✦
            </span>

            {isAuthenticated ? (
              <Link href={ROUTES.dashboard} className="taw-nav-link">
                Dashboard
              </Link>
            ) : (
              <Link href={ROUTES.login} className="taw-nav-link">
                Sign in
              </Link>
            )}

            <Link href="/#menuBoard" className="taw-nav-order-btn">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#FFE29A]" aria-hidden="true" />
              <span>Order Menu</span>
            </Link>
          </nav>

          {/* Mobile Right: Order Pill */}
          <div className="taw-nav-mob-right">
            <Link href="/#menuBoard" className="taw-nav-order-btn">
              <Flame className="h-3 w-3 shrink-0 text-[#FFE29A]" aria-hidden="true" />
              <span>Order</span>
            </Link>
          </div>
        </div>

        <div className="taw-nav-glow-line" aria-hidden="true" />
      </header>

      {/* Mobile Brass-Framed Cinzel Serif Slide-Down Drawer */}
      {drawerOpen ? (
        <nav
          id="taw-mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="taw-mob-drawer md:hidden"
        >
          {[...LEFT_NAV, ...RIGHT_NAV].map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={cn("taw-mob-drawer-link", activeId === item.id && "active")}
              onClick={() => setDrawerOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="taw-mob-drawer-foot">
            <Link
              href={isAuthenticated ? ROUTES.dashboard : ROUTES.login}
              className="taw-nav-link"
              onClick={() => setDrawerOpen(false)}
            >
              {isAuthenticated ? "Dashboard" : "Sign in"}
            </Link>
            <Link
              href="/#menuBoard"
              className="taw-nav-order-btn"
              onClick={() => setDrawerOpen(false)}
            >
              <Flame className="h-3.5 w-3.5 text-[#FFE29A]" aria-hidden="true" />
              <span>Order Menu</span>
            </Link>
          </div>
        </nav>
      ) : null}
    </>
  );
}
