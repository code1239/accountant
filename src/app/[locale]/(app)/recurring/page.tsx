import { getLocale, getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnCls, btnGhostCls, cardCls, pillCls } from "@/components/ui";
import { listRules } from "@/db/queries/rules";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { monthNames } from "@/lib/month-names";
import { requireUser } from "@/lib/session";
import { deleteRuleAction, toggleRuleActiveAction } from "./actions";

export default async function RecurringPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("recurring");
  const rules = await listRules(user.id);
  const months = monthNames(locale);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{t("subtitle")}</p>
        </div>
        <Link href="/recurring/new" className={btnCls}>
          {t("new")}
        </Link>
      </div>

      <section className={`${cardCls} overflow-x-auto`}>
        {rules.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{t("empty")}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted">
              <tr>
                <th className="pb-2 pr-4">{t("colTitle")}</th>
                <th className="pb-2 pr-4">{t("colCategory")}</th>
                <th className="pb-2 pr-4 text-right">{t("colAmount")}</th>
                <th className="pb-2 pr-4">{t("colSchedule")}</th>
                <th className="pb-2 pr-4">{t("colStatus")}</th>
                <th className="pb-2">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rules.map((r) => (
                <tr key={r.id} className={r.isActive ? "" : "opacity-60"}>
                  <td className="py-3 pr-4">
                    <div className="font-medium">{r.title}</div>
                    <div className="text-xs text-muted">
                      {t("from", { date: formatDate(r.startDate, locale) })},{" "}
                      {r.endDate ? t("until", { date: formatDate(r.endDate, locale) }) : t("noEnd")}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    {r.categoryName ? (
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: r.categoryColor ?? undefined }}
                        />
                        {r.categoryName}
                      </span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td
                    className={`whitespace-nowrap py-3 pr-4 text-right font-medium ${
                      r.type === "income" ? "text-success" : "text-danger"
                    }`}
                  >
                    {r.type === "income" ? "+" : "-"}
                    {formatMoney(r.amount, locale, user.currency)}
                  </td>
                  <td className="py-3 pr-4">
                    {r.frequency === "monthly"
                      ? t("monthlyOn", { day: r.dayOfMonth })
                      : t("yearlyOn", { date: `${r.dayOfMonth} ${months[(r.monthOfYear ?? 1) - 1]}` })}
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`${pillCls} ${r.isActive ? "bg-success/10 text-success" : "bg-muted/15 text-muted"}`}>
                      {r.isActive ? t("active") : t("inactive")}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/recurring/${r.id}`} className={btnGhostCls}>
                        {t("edit")}
                      </Link>
                      <form action={toggleRuleActiveAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <button type="submit" className={btnGhostCls}>
                          {r.isActive ? t("deactivate") : t("activate")}
                        </button>
                      </form>
                      <form action={deleteRuleAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message={t("confirmDelete")} className={btnGhostCls}>
                          {t("delete")}
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
