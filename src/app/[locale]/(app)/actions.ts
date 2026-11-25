"use server";

import { getLocale } from "next-intl/server";
import { signOut } from "@/auth";
import { redirect } from "@/i18n/navigation";

export async function logoutAction() {
  await signOut({ redirect: false });
  redirect({ href: "/login", locale: await getLocale() });
}
