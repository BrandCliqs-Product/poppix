import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "./lib/supabase/env";

const PROTECTED_PREFIXES = [
  "/feed",
  "/connect",
  "/chat",
  "/my-posts",
  "/profile",
  "/content-lab",
  "/insights",
  "/settings",
  "/onboarding",
  "/admin",
];

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

export async function proxy(request: NextRequest) {
  const { url, publishableKey, isConfigured } = getSupabasePublicEnv();
  const pathname = request.nextUrl.pathname;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_ROUTES.some((p) => pathname.startsWith(p));

  // Skip Supabase Auth network round-trip on public pages (/, /careers, /legal, /post/[id], etc.)
  if (!isConfigured || (!isProtected && !isAuthPage)) {
    return NextResponse.next();
  }

  // On auth pages (/login, /signup), skip getUser() if no Supabase session cookie exists
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  if (isAuthPage && !hasAuthCookie) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const hasUser = Boolean(data?.claims?.sub);

  if (isProtected && !hasUser) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && hasUser) {
    const feedUrl = request.nextUrl.clone();
    feedUrl.pathname = "/feed";
    return NextResponse.redirect(feedUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
