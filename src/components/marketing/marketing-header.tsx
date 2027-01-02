/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Crown, Flame, IdCard, LogOut, Menu, User, X } from "lucide-react";
import { TakeAWokSignInModal, type SignInTabRole } from "@/components/auth/take-a-wok-signin-modal";
import {
  onOpenTakeAWokSignInModal,
  signOutTakeAWok,
  useTakeAWokAccess,
} from "@/lib/auth/take-a-wok-access";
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
  const gradId = side === "left" ? "tawBrassGradL" : "tawBrassGradR";
  return (
    <svg
      viewBox="0 0 88 72"
      preserveAspectRatio="none"
      className={cn("taw-nav-lattice", side)}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="88" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E611B" />
          <stop offset="28%" stopColor="#F4D387" />
          <stop offset="50%" stopColor="#FFF4D2" />
          <stop offset="76%" stopColor="#C99133" />
          <stop offset="100%" stopColor="#6F4A12" />
        </linearGradient>
      </defs>

      {/* Recessed dark bronze backing inside the rails */}
      <path d="M0 5h88v8H44v46h44v8H0V5Z" fill="rgba(22, 14, 8, 0.88)" />
      {/* Inner Chinese key-fret geometric lattice */}
      <path
        d="M8 9h42v3.5H11.5v47H50V63H8V9Zm8.5 8h25v3H19.5v32h22v3h-25V17Zm8.5 8h15v3H28v16h12v3H25V25Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.92"
      />
      {/* Vertical interlock bars */}
      <path
        d="M22.5 12.5h3v10h-3v-10Zm0 37h3v10h-3v-10Zm11.5-28h3v29h-3v-29Zm-26 13h19v3H8v-3Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.9"
      />
    </svg>
  );
}

function ActivePlaqueFrame() {
  return (
    <svg
      viewBox="0 0 220 44"
      preserveAspectRatio="none"
      className="taw-active-plaque-svg"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="tawPlaqueGold"
          x1="0"
          y1="0"
          x2="220"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#B88128" />
          <stop offset="28%" stopColor="#F5D384" />
          <stop offset="50%" stopColor="#FFF5D4" />
          <stop offset="72%" stopColor="#E4B358" />
          <stop offset="100%" stopColor="#9A681B" />
        </linearGradient>
        <linearGradient
          id="tawPlaqueBg"
          x1="0"
          y1="0"
          x2="0"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="rgba(72, 38, 16, 0.86)" />
          <stop offset="55%" stopColor="rgba(30, 16, 8, 0.94)" />
          <stop offset="100%" stopColor="rgba(54, 24, 9, 0.92)" />
        </linearGradient>
      </defs>
      {/* Outer scalloped/notched gold frame */}
      <path
        d="M14 2H206C206 9 211 14 218 14V30C211 30 206 35 206 42H14C14 35 9 30 2 30V14C9 14 14 9 14 2Z"
        fill="url(#tawPlaqueBg)"
        stroke="url(#tawPlaqueGold)"
        strokeWidth="2"
      />
      {/* Inset hairline bevel */}
      <path
        d="M17.5 5.5H202.5C203.2 11.2 207.8 15.8 214.5 16.5V27.5C207.8 28.2 203.2 32.8 202.5 38.5H17.5C16.8 32.8 12.2 28.2 5.5 27.5V16.5C12.2 15.8 16.8 11.2 17.5 5.5Z"
        stroke="rgba(255, 232, 168, 0.42)"
        strokeWidth="0.9"
      />
    </svg>
  );
}

function CornerBracket({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={cn("taw-drawer-corner", pos)}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 2h22v3H5v19H2V2Zm6 6h12v2.5H10.5V20H8V8Zm6 6h5v2h-3v3h-2v-5Z"
        fill="#E8BE66"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function MarketingHeader({ isAuthenticated = false }: MarketingHeaderProps) {
  const [activeId, setActiveId] = React.useState<string>("story");
  const [scrolled, setScrolled] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [authModalOpen, setAuthModalOpen] = React.useState(false);
  const [authModalTab, setAuthModalTab] = React.useState<SignInTabRole>("customer");
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const tawSession = useTakeAWokAccess();

  React.useEffect(() => {
    return onOpenTakeAWokSignInModal((tab) => {
      setDrawerOpen(false);
      setAccountMenuOpen(false);
      setAuthModalTab(tab ?? "customer");
      setAuthModalOpen(true);
    });
  }, []);

  const openSignIn = (e?: React.MouseEvent, tab: SignInTabRole = "customer") => {
    if (e) e.preventDefault();
    setDrawerOpen(false);
    setAccountMenuOpen(false);
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleSignOut = () => {
    signOutTakeAWok();
    setAccountMenuOpen(false);
    setDrawerOpen(false);
  };

  const firstWord = tawSession?.displayName.split(" ")[0] ?? "Guest";
  const isStaffOrOwner = tawSession?.role === "employee" || tawSession?.role === "admin";
  const isCustomer = tawSession?.role === "customer";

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
        <div className="taw-nav-rail top" aria-hidden="true" />
        <div className="taw-nav-rail bottom" aria-hidden="true" />
        <div className="taw-nav-hearth-flare" aria-hidden="true" />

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
          <nav aria-label="Primary left" className="taw-nav-wing left">
            {LEFT_NAV.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 ? (
                    <span className="taw-nav-diamond" aria-hidden="true">
                      ✦
                    </span>
                  ) : null}
                  <Link href={item.href} className={cn("taw-nav-link", isActive && "active")}>
                    {isActive ? <ActivePlaqueFrame /> : null}
                    <span className="taw-nav-link-txt">{item.label}</span>
                  </Link>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Center Fixed-Height Slot -> Out-of-Flow Hanging 24K Pavilion Crest (Zero Row Stretch!) */}
          <div className="taw-crest-slot">
            <Link href={ROUTES.home} className="taw-crest-link" aria-label="TAKE A WOK — Home">
              <img
                src="/brand/take-a-wok-crest.png"
                alt="TAKE A WOK"
                className="taw-crest-img"
                width={294}
                height={350}
              />
              <span className="taw-crest-fire-pulse" aria-hidden="true" />
            </Link>
          </div>

          {/* Desktop Right Wing (Full-Span Balanced Serif + Beveled Ember Order CTA) */}
          <nav aria-label="Primary right" className="taw-nav-wing right">
            {RIGHT_NAV.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 ? (
                    <span className="taw-nav-diamond" aria-hidden="true">
                      ✦
                    </span>
                  ) : null}
                  <Link href={item.href} className={cn("taw-nav-link", isActive && "active")}>
                    {isActive ? <ActivePlaqueFrame /> : null}
                    <span className="taw-nav-link-txt">{item.label}</span>
                  </Link>
                </React.Fragment>
              );
            })}

            <span className="taw-nav-diamond" aria-hidden="true">
              ✦
            </span>

            {isStaffOrOwner ? (
              <Link href="/portal" className="taw-nav-link taw-nav-user-pill">
                <span className="taw-nav-link-txt inline-flex items-center gap-1.5">
                  {tawSession?.role === "admin" ? (
                    <Crown className="h-3.5 w-3.5 text-[#FFE29C]" aria-hidden="true" />
                  ) : (
                    <IdCard className="h-3.5 w-3.5 text-[#FFE29C]" aria-hidden="true" />
                  )}
                  {tawSession?.role === "admin" ? "Owner" : "Staff"}
                </span>
              </Link>
            ) : isCustomer ? (
              <div className="taw-nav-user-wrap">
                <button
                  type="button"
                  className="taw-nav-link taw-nav-user-pill"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((v) => !v)}
                >
                  <span className="taw-nav-link-txt inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-[#FFE29C]" aria-hidden="true" />
                    Hi, {firstWord}
                    <ChevronDown className="h-3 w-3 opacity-80" aria-hidden="true" />
                  </span>
                </button>
                {accountMenuOpen ? (
                  <div className="taw-user-dropdown">
                    <div className="taw-user-dd-head">
                      <strong>{tawSession?.displayName}</strong>
                      <span>
                        {tawSession?.orderInfo.orderMode.toUpperCase()}
                        {tawSession?.orderInfo.locationNote
                          ? ` · ${tawSession.orderInfo.locationNote}`
                          : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="taw-user-dd-item"
                      onClick={() => openSignIn(undefined, "customer")}
                    >
                      Edit Order Info
                    </button>
                    <button
                      type="button"
                      className="taw-user-dd-item is-danger"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : isAuthenticated ? (
              <Link href={ROUTES.dashboard} className="taw-nav-link">
                <span className="taw-nav-link-txt">Dashboard</span>
              </Link>
            ) : (
              <Link
                href={ROUTES.login}
                className="taw-nav-link"
                data-nav-signin
                onClick={(e) => openSignIn(e, "customer")}
              >
                <span className="taw-nav-link-txt">Sign in</span>
              </Link>
            )}

            <Link href="/#menuBoard" className="taw-nav-order-btn">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#FFE5A3]" aria-hidden="true" />
              <span>Order Menu</span>
            </Link>
          </nav>

          {/* Mobile Right: Order Pill */}
          <div className="taw-nav-mob-right">
            <Link href="/#menuBoard" className="taw-nav-order-btn taw-mob-order-btn">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#FFE5A3]" aria-hidden="true" />
              <span>Order</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Brass-Framed Cinzel Serif Slide-Down Drawer */}
      {drawerOpen ? (
        <nav
          id="taw-mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="taw-mob-drawer md:hidden"
        >
          <CornerBracket pos="tl" />
          <CornerBracket pos="tr" />
          <CornerBracket pos="bl" />
          <CornerBracket pos="br" />

          {[...LEFT_NAV, ...RIGHT_NAV].map((item, idx) => {
            const isActive = activeId === item.id;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 ? <span className="taw-mob-drawer-div" aria-hidden="true" /> : null}
                <Link
                  href={item.href}
                  className={cn("taw-mob-drawer-link", isActive && "active")}
                  onClick={() => setDrawerOpen(false)}
                >
                  {isActive ? <ActivePlaqueFrame /> : null}
                  <span className="taw-nav-link-txt">{item.label}</span>
                </Link>
              </React.Fragment>
            );
          })}
          <div className="taw-mob-drawer-foot">
            {isStaffOrOwner ? (
              <Link href="/portal" className="taw-nav-link" onClick={() => setDrawerOpen(false)}>
                <span className="taw-nav-link-txt">
                  {tawSession?.role === "admin" ? "Owner Portal" : "Staff Queue"}
                </span>
              </Link>
            ) : isCustomer ? (
              <button type="button" className="taw-nav-link" onClick={handleSignOut}>
                <span className="taw-nav-link-txt">Sign Out ({firstWord})</span>
              </button>
            ) : (
              <Link
                href={isAuthenticated ? ROUTES.dashboard : ROUTES.login}
                className="taw-nav-link"
                data-mob-signin
                onClick={(e) => {
                  if (!isAuthenticated) openSignIn(e, "customer");
                  else setDrawerOpen(false);
                }}
              >
                <span className="taw-nav-link-txt">
                  {isAuthenticated ? "Dashboard" : "Sign in"}
                </span>
              </Link>
            )}
            <Link
              href="/#menuBoard"
              className="taw-nav-order-btn"
              onClick={() => setDrawerOpen(false)}
            >
              <Flame className="h-3.5 w-3.5 text-[#FFE5A3]" aria-hidden="true" />
              <span>Order Menu</span>
            </Link>
          </div>
        </nav>
      ) : null}

      <TakeAWokSignInModal
        open={authModalOpen}
        mode="overlay"
        initialTab={authModalTab}
        onClose={() => setAuthModalOpen(false)}
      />
    </>
  );
}
