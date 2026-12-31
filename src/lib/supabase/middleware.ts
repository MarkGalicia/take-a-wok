import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isGuestOnlyAuthPath, isProtectedPath, ROUTES } from "@/lib/constants/routes";
import { getPublicSupabaseEnv, isSupabaseConfigured } from "@/lib/env/public";
import { getSafeRedirectPath } from "@/lib/validation/redirect";
import type { Database } from "@/types/database.types";

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

/**
 * Refreshes the Supabase auth session on matching requests and applies coarse
 * route-boundary redirects. Strict authentication and authorization checks are
 * also enforced inside Server Components, Server Actions, and RLS policies.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;

  if (!isSupabaseConfigured()) {
    if (isProtectedPath(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = ROUTES.login;
      loginUrl.searchParams.set("error", "configuration_required");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const { supabaseUrl, supabasePublicKey } = getPublicSupabaseEnv();

  const supabase = createServerClient<Database>(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Always verify the user with Supabase Auth rather than trusting raw session cookies.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ROUTES.login;
    const safeNext = getSafeRedirectPath(`${pathname}${search}`, ROUTES.dashboard);
    loginUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isGuestOnlyAuthPath(pathname)) {
    const nextParam = request.nextUrl.searchParams.get("next");
    const destination = getSafeRedirectPath(nextParam, ROUTES.dashboard);
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = destination.split("?")[0] ?? ROUTES.dashboard;
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
