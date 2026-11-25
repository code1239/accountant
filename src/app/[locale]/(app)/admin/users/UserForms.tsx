"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import { createUserAction, resetPasswordAction, type ActionState } from "./actions";

export function CreateUserForm() {
  const t = useTranslations("admin");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionState, FormData>(createUserAction, {});

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="cu-username" className={labelCls}>
          {t("username")}
        </label>
        <input id="cu-username" name="username" required minLength={3} autoComplete="off" className={inputCls} />
        <p className="mt-1 text-xs text-muted">{t("usernameHint")}</p>
      </div>
      <div>
        <label htmlFor="cu-password" className={labelCls}>
          {t("password")}
        </label>
        <input
          id="cu-password"
          name="password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          className={inputCls}
        />
        <p className="mt-1 text-xs text-muted">{t("passwordHint")}</p>
      </div>
      <div>
        <label htmlFor="cu-email" className={labelCls}>
          {t("email")}
        </label>
        <input id="cu-email" name="email" type="email" autoComplete="off" className={inputCls} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="cu-role" className={labelCls}>
            {t("role")}
          </label>
          <select id="cu-role" name="role" defaultValue="user" className={inputCls}>
            <option value="user">{t("roleUser")}</option>
            <option value="admin">{t("roleAdmin")}</option>
          </select>
        </div>
        <div>
          <label htmlFor="cu-locale" className={labelCls}>
            {t("locale")}
          </label>
          <select id="cu-locale" name="locale" defaultValue="tr" className={inputCls}>
            <option value="tr">Türkçe</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className={btnCls}>
          {t("create")}
        </button>
        {state.ok && <p className="text-sm text-success">{t("created")}</p>}
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            {t(`errors.${state.error}`)}
          </p>
        )}
      </div>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: string }) {
  const t = useTranslations("admin");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionState, FormData>(resetPasswordAction, {});

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={userId} />
      <input
        name="password"
        type="password"
        required
        minLength={10}
        autoComplete="new-password"
        placeholder={t("newPassword")}
        aria-label={t("newPassword")}
        className="w-44 rounded-md border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
      <button type="submit" disabled={pending} className={btnGhostCls}>
        {t("resetPassword")}
      </button>
      {state.ok && <span className="text-xs text-success">{t("passwordUpdated")}</span>}
      {state.error && <span className="text-xs text-danger">{t(`errors.${state.error}`)}</span>}
    </form>
  );
}
