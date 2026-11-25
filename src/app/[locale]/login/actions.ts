"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { signIn } from "@/auth";
import { clearFailures, recentFailures, recordFailure } from "@/db/queries/login-attempts";
import { redirect } from "@/i18n/navigation";
import { clientIp, isLoginBlocked, normalizeUsername } from "@/lib/login-limit";

export type LoginState = { error: "invalid" | "locked" | "generic" | null; username: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const key = normalizeUsername(username);
  const ip = clientIp(await headers());

  // Checked before signIn so a blocked attempt never reaches bcrypt or reveals whether the password was right.
  if (isLoginBlocked(await recentFailures(key, ip))) {
    return { error: "locked", username };
  }

  try {
    await signIn("credentials", {
      username,
      password: String(formData.get("password") ?? ""),
      redirect: false,
    });
  } catch (e) {
    if (e instanceof AuthError) {
      if (e.type === "CredentialsSignin") {
        await recordFailure(key, ip);
        return { error: "invalid", username };
      }
      return { error: "generic", username };
    }
    throw e;
  }
  await clearFailures(key);
  redirect({ href: "/dashboard", locale: await getLocale() });
  return { error: null, username };
}
