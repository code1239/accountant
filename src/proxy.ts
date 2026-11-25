import NextAuth from "next-auth";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { routing } from "./i18n/routing";

const intl = createIntlMiddleware(routing);
const { auth } = NextAuth(authConfig);
const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

/**
 * Wrapped in Auth.js `auth()` so every page request (navigation, server action) re-issues the
 * session cookie with a fresh 30-minute expiry, and an expired one is cleared.
 * Only a coarse gate: real authorization happens in requireUser() / requireAdmin().
 */
export default auth((req) => {
  const match = req.nextUrl.pathname.match(/^\/(tr|en)(\/.*)?$/);
  if (match) {
    const [, locale, rest = ""] = match;
    const isLogin = rest === "/login";
    if (!req.auth && !isLogin) {
      const url = new URL(`/${locale}/login`, req.url);
      // A cookie that no longer yields a session means it timed out.
      if (SESSION_COOKIES.some((c) => req.cookies.has(c))) url.searchParams.set("reason", "expired");
      return NextResponse.redirect(url);
    }
  }
  return intl(req);
});

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*[.]).*)"],
};
