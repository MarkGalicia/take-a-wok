"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/features/auth/actions/auth-actions";
import { ORGANIZATION_ROLE_LABELS, type OrganizationRole } from "@/lib/constants/roles";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export interface DashboardShellProps {
  userEmail: string;
  userDisplayName: string;
  userAvatarUrl: string | null;
  organizationName: string;
  organizationSlug: string;
  organizationRole: OrganizationRole;
  organizations: Array<{ id: string; name: string; slug: string; role: OrganizationRole }>;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Overview", href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: "Organization", href: ROUTES.organization, icon: Building2 },
  { label: "Account", href: ROUTES.account, icon: User },
  { label: "Preferences", href: ROUTES.settings, icon: Settings },
] as const;

export function DashboardShell({
  userEmail,
  userDisplayName,
  userAvatarUrl,
  organizationName,
  organizationSlug,
  organizationRole,
  organizations,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Application navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === ROUTES.dashboard
            ? pathname === ROUTES.dashboard
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-background flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="border-border bg-surface hidden w-64 shrink-0 flex-col border-r lg:flex">
        <div className="border-border flex h-16 items-center border-b px-5">
          <BrandLogo href={ROUTES.dashboard} />
        </div>

        <div className="border-border border-b p-4">
          <DropdownMenu
            align="left"
            className="w-full"
            trigger={
              <div className="border-border bg-surface-elevated hover:bg-muted/50 flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm">
                <div className="min-w-0">
                  <p className="text-foreground truncate font-medium">{organizationName}</p>
                  <p className="text-muted-foreground truncate text-xs">/{organizationSlug}</p>
                </div>
                <ChevronDown
                  className="text-muted-foreground h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              </div>
            }
          >
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {organizations.map((org) => (
              <DropdownMenuItem key={org.id} disabled={org.slug === organizationSlug}>
                <span className="truncate">{org.name}</span>
                <Badge variant="outline" className="ml-auto text-[10px]">
                  {ORGANIZATION_ROLE_LABELS[org.role]}
                </Badge>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Multi-workspace switching placeholder</DropdownMenuLabel>
          </DropdownMenu>
        </div>

        <div className="flex-1 p-3">{renderNavLinks()}</div>

        <div className="border-border border-t p-4">
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="border-border bg-surface relative flex w-72 max-w-[80vw] flex-col border-r">
            <div className="border-border flex h-16 items-center justify-between border-b px-4">
              <BrandLogo href={ROUTES.dashboard} />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="border-border border-b px-4 py-3">
              <p className="text-foreground truncate text-sm font-medium">{organizationName}</p>
              <p className="text-muted-foreground truncate text-xs">
                /{organizationSlug} · {ORGANIZATION_ROLE_LABELS[organizationRole]}
              </p>
            </div>
            <div className="flex-1 p-3">{renderNavLinks(() => setMobileMenuOpen(false))}</div>
            <div className="border-border border-t p-4">
              <form action={signOutAction}>
                <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border bg-background/95 sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <div className="hidden items-center gap-2 text-sm sm:flex">
              <span className="text-foreground font-medium">{organizationName}</span>
              <Badge variant="outline">{ORGANIZATION_ROLE_LABELS[organizationRole]}</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu
              trigger={
                <div className="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-1.5">
                  <Avatar
                    src={userAvatarUrl}
                    alt={userDisplayName}
                    fallbackText={userDisplayName || userEmail}
                    size="sm"
                  />
                  <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                    {userDisplayName || userEmail}
                  </span>
                </div>
              }
            >
              <DropdownMenuLabel>
                <p className="text-foreground truncate font-medium">{userDisplayName}</p>
                <p className="text-muted-foreground truncate text-xs">{userEmail}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link
                href={ROUTES.account}
                className="text-foreground hover:bg-muted flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-sm"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Account
              </Link>
              <Link
                href={ROUTES.settings}
                className="text-foreground hover:bg-muted flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-sm"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Preferences
              </Link>
              <DropdownMenuSeparator />
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="text-destructive hover:bg-muted flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-sm"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </form>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
