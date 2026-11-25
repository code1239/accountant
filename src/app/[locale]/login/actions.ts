"use server";

import { AuthError } from "next-auth";
import { getLocale } from "next-intl/server";
import { signIn } from "@/auth";
import { redirect } from "@/i18n/navigation";

export type LoginState = { error: "invalid" | "generic" | null; username: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  try {
    await signIn("credentials", {
      username,
      password: String(formData.get("password") ?? ""),
      redirect: false,
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: e.type === "CredentialsSignin" ? "invalid" : "generic", username };
    }
    throw e;
  }
  redirect({ href: "/dashboard", locale: await getLocale() });
  return { error: null, username };
}
