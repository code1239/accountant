import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createIntlMiddleware(routing);
const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

/**
 * Optimistic check only: a missing session cookie sends the visitor to the login page.
 * Real authorization happens server-side in requireUser() / requireAdmin().
 */
export default function proxy(req: NextRequest) {
  const match = req.nextUrl.pathname.match(/^\/(tr|en)(\/.*)?$/);
  if (match) {
    const [, locale, rest = ""] = match;
    const isLogin = rest === "/login";
    const hasSession = SESSION_COOKIES.some((c) => req.cookies.has(c));
    if (!hasSession && !isLogin) {
      return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
    }
  }
  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*[.]).*)"],
};
