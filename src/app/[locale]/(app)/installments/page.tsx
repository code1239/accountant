import { getLocale, getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnCls, btnGhostCls, cardCls, pillCls } from "@/components/ui";
import { listPlans } from "@/db/queries/installments";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import { formatMoney, fromCents, toCents } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { deletePlanAction } from "./actions";

export default async function InstallmentsPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("installments");
  const plans = await listPlans(user.id);
  const money = (v: string) => formatMoney(v, locale, user.currency);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{t("subtitle")}</p>
        </div>
        <Link href="/installments/new" className={btnCls}>
          {t("new")}
        </Link>
      </div>

      {plans.length === 0 ? (
        <section className={cardCls}>
          <p className="py-6 text-center text-sm text-muted">{t("empty")}</p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {plans.map((p) => {
            const percent = Math.round((p.paidCount / p.installmentCount) * 100);
            const remaining = fromCents(toCents(p.totalAmount) - toCents(p.paidAmount));
            const done = p.paidCount >= p.installmentCount;
            return (
              <section key={p.id} className={cardCls}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{p.title}</h2>
                    <p className="mt-0.5 text-xs text-muted">{t("perMonth", { day: p.dayOfMonth })}</p>
                  </div>
                  {p.categoryName && (
                    <span className="inline-flex items-center gap-2 text-xs text-muted">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: p.categoryColor ?? undefined }}
                      />
                      {p.categoryName}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium">{t("progress", { paid: p.paidCount, total: p.installmentCount })}</span>
                    {done ? (
                      <span className={`${pillCls} bg-success/10 text-success`}>{t("allPaid")}</span>
                    ) : (
                      <span className="text-muted">{percent}%</span>
                    )}
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">{t("total")}</dt>
                    <dd className="font-semibold">{money(p.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{t("paid")}</dt>
                    <dd className="font-semibold text-success">{money(p.paidAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{t("remaining")}</dt>
                    <dd className="font-semibold text-danger">{money(remaining)}</dd>
                  </div>
                </dl>

                {p.nextDue && (
                  <p className="mt-3 text-xs text-muted">
                    {t("nextDue")}: {formatDate(p.nextDue, locale)}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2">
                  <Link href={`/installments/${p.id}`} className={btnGhostCls}>
                    {t("edit")}
                  </Link>
                  <form action={deletePlanAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmButton message={t("confirmDelete")} className={btnGhostCls}>
                      {t("delete")}
                    </ConfirmButton>
                  </form>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
