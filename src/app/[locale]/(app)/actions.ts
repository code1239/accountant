"use server";

import { getLocale } from "next-intl/server";
import { signOut } from "@/auth";
import { redirect } from "@/i18n/navigation";

export async function logoutAction() {
  await signOut({ redirect: false });
  redirect({ href: "/login", locale: await getLocale() });
}

/** Called by IdleTimeout after 30 minutes without user activity. */
export async function idleLogoutAction() {
  await signOut({ redirect: false });
  redirect({ href: { pathname: "/login", query: { reason: "idle" } }, locale: await getLocale() });
}
