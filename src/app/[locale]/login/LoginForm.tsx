"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { btnCls, inputCls, labelCls } from "@/components/ui";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const t = useTranslations("login");
  const [showPassword, setShowPassword] = useState(false);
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
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className={`${inputCls} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            aria-pressed={showPassword}
            title={showPassword ? t("hidePassword") : t("showPassword")}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted transition hover:text-foreground focus-visible:text-primary focus-visible:outline-none"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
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
