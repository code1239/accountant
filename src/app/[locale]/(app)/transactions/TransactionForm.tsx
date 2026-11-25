"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState, startTransition } from "react";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { saveTransactionAction, type TxState } from "./actions";

export type TxFormInitial = {
  id?: string;
  type: "income" | "expense";
  title: string;
  categoryId: string;
  propertyId: string;
  amount: string;
  dueDate: string;
  status: "pending" | "paid";
  note: string;
};

export type CategoryOption = { id: string; name: string; type: "income" | "expense" };
export type PropertyOption = { id: string; name: string };

export function TransactionForm({
  initial,
  categories,
  properties,
  cancelHref,
}: {
  initial: TxFormInitial;
  categories: CategoryOption[];
  properties: PropertyOption[];
  cancelHref: string;
}) {
  const t = useTranslations("transactions");
  const [type, setType] = useState(initial.type);
  const [state, action, pending] = useActionState<TxState, FormData>(saveTransactionAction, {});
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
        <label htmlFor="tx-type" className={labelCls}>
          {t("form.type")}
        </label>
        <select
          id="tx-type"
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
        <label htmlFor="tx-category" className={labelCls}>
          {t("form.category")}
        </label>
        <select
          key={type}
          id="tx-category"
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
        <label htmlFor="tx-property" className={labelCls}>
          {t("form.property")}
        </label>
        <select id="tx-property" name="propertyId" defaultValue={initial.propertyId} className={inputCls}>
          <option value="">{t("form.noProperty")}</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="tx-title" className={labelCls}>
          {t("form.title")}
        </label>
        <input id="tx-title" name="title" required maxLength={160} defaultValue={initial.title} className={inputCls} />
      </div>
      <div>
        <label htmlFor="tx-amount" className={labelCls}>
          {t("form.amount")}
        </label>
        <input
          id="tx-amount"
          name="amount"
          required
          inputMode="decimal"
          pattern="[0-9]+([.,][0-9]{1,2})?"
          defaultValue={initial.amount}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="tx-date" className={labelCls}>
          {t("form.dueDate")}
        </label>
        <input id="tx-date" name="dueDate" type="date" required defaultValue={initial.dueDate} className={inputCls} />
      </div>
      <div>
        <label htmlFor="tx-status" className={labelCls}>
          {t("form.status")}
        </label>
        <select id="tx-status" name="status" defaultValue={initial.status} className={inputCls}>
          <option value="pending">{t("pending")}</option>
          <option value="paid">{t("paid")}</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="tx-note" className={labelCls}>
          {t("form.note")}
        </label>
        <textarea id="tx-note" name="note" rows={2} maxLength={1000} defaultValue={initial.note} className={inputCls} />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={btnCls}>
          {t("form.save")}
        </button>
        <Link href={cancelHref} className={btnGhostCls}>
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
