"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState } from "react";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { savePlanAction, type PlanState } from "./actions";

export type PlanFormInitial = {
  id?: string;
  title: string;
  categoryId: string;
  totalAmount: string;
  installmentCount: string;
  startDate: string;
  dayOfMonth: string;
};

export type PlanCategoryOption = { id: string; name: string };

export function PlanForm({
  initial,
  categories,
}: {
  initial: PlanFormInitial;
  categories: PlanCategoryOption[];
}) {
  const t = useTranslations("installments");
  const editing = Boolean(initial.id);
  const [state, action, pending] = useActionState<PlanState, FormData>(savePlanAction, {});

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        // Dispatch manually so React 19 does not reset the fields when validation fails.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="sm:col-span-2">
        <label htmlFor="p-title" className={labelCls}>
          {t("form.title")}
        </label>
        <input id="p-title" name="title" required maxLength={160} defaultValue={initial.title} className={inputCls} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-category" className={labelCls}>
          {t("form.category")}
        </label>
        <select id="p-category" name="categoryId" defaultValue={initial.categoryId} className={inputCls}>
          <option value="">{t("form.noCategory")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="p-total" className={labelCls}>
          {t("form.totalAmount")}
        </label>
        <input
          id="p-total"
          name="totalAmount"
          required={!editing}
          disabled={editing}
          inputMode="decimal"
          pattern="[0-9]+([.,][0-9]{1,2})?"
          defaultValue={initial.totalAmount}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="p-count" className={labelCls}>
          {t("form.count")}
        </label>
        <input
          id="p-count"
          name="installmentCount"
          type="number"
          min={2}
          max={60}
          required={!editing}
          disabled={editing}
          defaultValue={initial.installmentCount}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="p-start" className={labelCls}>
          {t("form.startDate")}
        </label>
        <input
          id="p-start"
          name="startDate"
          type="date"
          required={!editing}
          disabled={editing}
          defaultValue={initial.startDate}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="p-day" className={labelCls}>
          {t("form.dayOfMonth")}
        </label>
        <input
          id="p-day"
          name="dayOfMonth"
          type="number"
          min={1}
          max={31}
          required={!editing}
          disabled={editing}
          defaultValue={initial.dayOfMonth}
          className={inputCls}
        />
      </div>
      <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary sm:col-span-2">
        {editing ? t("editNote") : t("info")}
      </p>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={btnCls}>
          {t("form.save")}
        </button>
        <Link href="/installments" className={btnGhostCls}>
          {t("form.cancel")}
        </Link>
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            {t(`errors.${state.error}`)}
          </p>
        )}
      </div>
    </form>
  );
}
