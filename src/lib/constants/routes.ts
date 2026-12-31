export const ROUTES = {
  home: "/",
  pricing: "/pricing",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  login: "/login",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  authConfirm: "/auth/confirm",
  onboarding: "/onboarding",
  dashboard: "/dashboard",
  account: "/dashboard/account",
  settings: "/dashboard/settings",
  organization: "/dashboard/organization",
  health: "/api/health",
} as const;

export const AUTH_GUEST_ONLY_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signUp];

export const PROTECTED_ROUTE_PREFIXES: readonly string[] = [ROUTES.dashboard, ROUTES.onboarding];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isGuestOnlyAuthPath(pathname: string): boolean {
  return AUTH_GUEST_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}
