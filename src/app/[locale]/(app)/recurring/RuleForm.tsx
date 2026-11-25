"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState, useState } from "react";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { saveRuleAction, type RuleState } from "./actions";

export type RuleFormInitial = {
  id?: string;
  type: "income" | "expense";
  title: string;
  categoryId: string;
  propertyId: string;
  amount: string;
  frequency: "monthly" | "yearly";
  dayOfMonth: string;
  monthOfYear: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

export type RuleCategoryOption = { id: string; name: string; type: "income" | "expense" };
export type RulePropertyOption = { id: string; name: string };

export function RuleForm({
  initial,
  categories,
  properties,
  monthNames,
}: {
  initial: RuleFormInitial;
  categories: RuleCategoryOption[];
  properties: RulePropertyOption[];
  monthNames: string[];
}) {
  const t = useTranslations("recurring");
  const [type, setType] = useState(initial.type);
  const [frequency, setFrequency] = useState(initial.frequency);
  const [state, action, pending] = useActionState<RuleState, FormData>(saveRuleAction, {});
  const options = categories.filter((c) => c.type === type);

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
      <div>
        <label htmlFor="r-type" className={labelCls}>
          {t("form.type")}
        </label>
        <select
          id="r-type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as "income" | "expense")}
          className={inputCls}
        >
          <option value="expense">{t("expense")}</option>
          <option value="income">{t("income")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="r-category" className={labelCls}>
          {t("form.category")}
        </label>
        <select
          key={type}
          id="r-category"
          name="categoryId"
          defaultValue={options.some((c) => c.id === initial.categoryId) ? initial.categoryId : ""}
          className={inputCls}
        >
          <option value="">{t("form.noCategory")}</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="r-property" className={labelCls}>
          {t("form.property")}
        </label>
        <select id="r-property" name="propertyId" defaultValue={initial.propertyId} className={inputCls}>
          <option value="">{t("form.noProperty")}</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="r-title" className={labelCls}>
          {t("form.title")}
        </label>
        <input id="r-title" name="title" required maxLength={160} defaultValue={initial.title} className={inputCls} />
      </div>
      <div>
        <label htmlFor="r-amount" className={labelCls}>
          {t("form.amount")}
        </label>
        <input
          id="r-amount"
          name="amount"
          required
          inputMode="decimal"
          pattern="[0-9]+([.,][0-9]{1,2})?"
          defaultValue={initial.amount}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="r-frequency" className={labelCls}>
          {t("form.frequency")}
        </label>
        <select
          id="r-frequency"
          name="frequency"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as "monthly" | "yearly")}
          className={inputCls}
        >
          <option value="monthly">{t("form.monthly")}</option>
          <option value="yearly">{t("form.yearly")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="r-day" className={labelCls}>
          {t("form.dayOfMonth")}
        </label>
        <input
          id="r-day"
          name="dayOfMonth"
          type="number"
          required
          min={1}
          max={31}
          defaultValue={initial.dayOfMonth}
          className={inputCls}
        />
      </div>
      {frequency === "yearly" ? (
        <div>
          <label htmlFor="r-month" className={labelCls}>
            {t("form.monthOfYear")}
          </label>
          <select id="r-month" name="monthOfYear" defaultValue={initial.monthOfYear || "1"} className={inputCls}>
            {monthNames.map((name, i) => (
              <option key={name} value={String(i + 1)}>
                {name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="monthOfYear" value="" />
      )}
      <div>
        <label htmlFor="r-start" className={labelCls}>
          {t("form.startDate")}
        </label>
        <input id="r-start" name="startDate" type="date" required defaultValue={initial.startDate} className={inputCls} />
      </div>
      <div>
        <label htmlFor="r-end" className={labelCls}>
          {t("form.endDate")}
        </label>
        <input id="r-end" name="endDate" type="date" defaultValue={initial.endDate} className={inputCls} />
        <p className="mt-1 text-xs text-muted">{t("form.endHint")}</p>
      </div>
      <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
        <input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="h-4 w-4 accent-[var(--primary)]" />
        {t("form.isActive")}
      </label>
      <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary sm:col-span-2">{t("info")}</p>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={btnCls}>
          {t("form.save")}
        </button>
        <Link href="/recurring" className={btnGhostCls}>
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
