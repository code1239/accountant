"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
  type CategoryState,
} from "./actions";

export function CreateCategoryForm() {
  const t = useTranslations("categories");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<CategoryState, FormData>(createCategoryAction, {});

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
      <div>
        <label htmlFor="cat-name" className={labelCls}>
          {t("name")}
        </label>
        <input id="cat-name" name="name" required maxLength={80} className={inputCls} />
      </div>
      <div>
        <label htmlFor="cat-type" className={labelCls}>
          {t("type")}
        </label>
        <select id="cat-type" name="type" defaultValue="expense" className={inputCls}>
          <option value="expense">{t("expense")}</option>
          <option value="income">{t("income")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="cat-color" className={labelCls}>
          {t("color")}
        </label>
        <input id="cat-color" name="color" type="color" defaultValue="#64748b" className="h-10 w-16 rounded-md border border-border bg-card p-1" />
      </div>
      <button type="submit" disabled={pending} className={btnCls}>
        {t("add")}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-danger sm:col-span-4">
          {t("errors.invalid")}
        </p>
      )}
    </form>
  );
}

export function CategoryRow({ id, name, color }: { id: string; name: string; color: string }) {
  const t = useTranslations("categories");
  const [state, action, pending] = useActionState<CategoryState, FormData>(updateCategoryAction, {});

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <form action={action} className="flex flex-1 flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <input
          name="color"
          type="color"
          defaultValue={color}
          aria-label={t("color")}
          className="h-9 w-12 rounded-md border border-border bg-card p-1"
        />
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={name}
          aria-label={t("name")}
          className="min-w-40 flex-1 rounded-md border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
        <button type="submit" disabled={pending} className={btnGhostCls}>
          {t("save")}
        </button>
        {state.ok && <span className="text-xs text-success">{t("saved")}</span>}
        {state.error && <span className="text-xs text-danger">{t("errors.invalid")}</span>}
      </form>
      <form action={deleteCategoryAction}>
        <input type="hidden" name="id" value={id} />
        <ConfirmButton message={t("confirmDelete")} className={btnGhostCls}>
          {t("delete")}
        </ConfirmButton>
      </form>
    </li>
  );
}
