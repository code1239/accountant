"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { btnCls, inputCls, labelCls } from "@/components/ui";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const t = useTranslations("login");
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, { error: null, username: "" });

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="username" className={labelCls}>
          {t("username")}
        </label>
        <input
          id="username"
          name="username"
          defaultValue={state.username}
          autoComplete="username"
          required
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="password" className={labelCls}>
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputCls}
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error === "invalid"
            ? t("errorInvalid")
            : state.error === "locked"
              ? t("errorLocked")
              : t("errorGeneric")}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btnCls} w-full`}>
        {t("submit")}
      </button>
    </form>
  );
}
