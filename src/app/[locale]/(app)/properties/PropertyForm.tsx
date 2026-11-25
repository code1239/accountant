"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState } from "react";
import { btnCls, btnGhostCls, inputCls, labelCls } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { savePropertyAction, type PropertyState } from "./actions";

export type PropertyFormInitial = {
  id?: string;
  name: string;
  address: string;
  tenantName: string;
  tenantPhone: string;
  notes: string;
};

export function PropertyForm({ initial }: { initial: PropertyFormInitial }) {
  const t = useTranslations("properties");
  const [state, action, pending] = useActionState<PropertyState, FormData>(savePropertyAction, {});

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
        <label htmlFor="pr-name" className={labelCls}>
          {t("name")}
        </label>
        <input id="pr-name" name="name" required maxLength={120} defaultValue={initial.name} className={inputCls} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="pr-address" className={labelCls}>
          {t("address")}
        </label>
        <input id="pr-address" name="address" maxLength={500} defaultValue={initial.address} className={inputCls} />
      </div>
      <div>
        <label htmlFor="pr-tenant" className={labelCls}>
          {t("tenantName")}
        </label>
        <input id="pr-tenant" name="tenantName" maxLength={120} defaultValue={initial.tenantName} className={inputCls} />
      </div>
      <div>
        <label htmlFor="pr-phone" className={labelCls}>
          {t("tenantPhone")}
        </label>
        <input id="pr-phone" name="tenantPhone" maxLength={40} defaultValue={initial.tenantPhone} className={inputCls} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="pr-notes" className={labelCls}>
          {t("notes")}
        </label>
        <textarea id="pr-notes" name="notes" rows={3} maxLength={2000} defaultValue={initial.notes} className={inputCls} />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={btnCls}>
          {t("form.save")}
        </button>
        <Link href="/properties" className={btnGhostCls}>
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
