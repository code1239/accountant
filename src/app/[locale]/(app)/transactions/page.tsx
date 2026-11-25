import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnCls, btnGhostCls, cardCls, inputCls, pillCls } from "@/components/ui";
import { listTransactions } from "@/db/queries/transactions";
import { Link } from "@/i18n/navigation";
import { formatDate, formatMonth, makeDate, shiftMonth, todayIn } from "@/lib/dates";
import { fromCents, formatMoney, toCents } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { monthSchema } from "@/lib/validation";
import { deleteTransactionAction, togglePaidAction } from "./actions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function TransactionsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const sp = await searchParams;
  const locale = await getLocale();
  const t = await getTranslations("transactions");

  const today = todayIn();
  const month = monthSchema.safeParse(sp.month).success ? (sp.month as string) : today.slice(0, 7);
  const type = sp.type === "income" || sp.type === "expense" ? sp.type : undefined;
  const status = sp.status === "pending" || sp.status === "paid" ? sp.status : undefined;

  const [y, m] = month.split("-").map(Number);
  const all = await listTransactions(user.id, { from: `${month}-01`, to: makeDate(y, m, 31) });
  const rows = all.filter((r) => (!type || r.type === type) && (!status || r.status === status));

  // Summary always covers the whole month, regardless of the table filters.
  const sum = (kind: "income" | "expense", paidOnly: boolean) =>
    all
      .filter((r) => r.type === kind && (!paidOnly || r.status === "paid"))
      .reduce((s, r) => s + toCents(r.amount), 0);
  const plannedIncome = sum("income", false);
  const plannedExpense = sum("expense", false);
  const paidIncome = sum("income", true);
  const paidExpense = sum("expense", true);
  const money = (cents: number) => formatMoney(fromCents(cents), locale, user.currency);

  const href = (mon: string) => ({
    pathname: "/transactions" as const,
    query: { month: mon, ...(type ? { type } : {}), ...(status ? { status } : {}) },
  });

  const cards = [
    {
      label: t("income"),
      planned: plannedIncome,
      realized: paidIncome,
      tone: "text-success",
      chip: "bg-success/10 text-success",
      Icon: TrendingUp,
    },
    {
      label: t("expense"),
      planned: plannedExpense,
      realized: paidExpense,
      tone: "text-danger",
      chip: "bg-danger/10 text-danger",
      Icon: TrendingDown,
    },
    {
      label: t("net"),
      planned: plannedIncome - plannedExpense,
      realized: paidIncome - paidExpense,
      tone: "text-foreground",
      chip: "bg-primary/10 text-primary",
      Icon: Wallet,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <Link href="/transactions/new" className={btnCls}>
          {t("new")}
        </Link>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Link href={href(shiftMonth(month, -1))} className={btnGhostCls}>
          {"<"} {t("prevMonth")}
        </Link>
        <h2 className="text-lg font-medium capitalize">{formatMonth(month, locale)}</h2>
        <Link href={href(shiftMonth(month, 1))} className={btnGhostCls}>
          {t("nextMonth")} {">"}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className={cardCls}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">{c.label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.chip}`}>
                <c.Icon size={16} />
              </span>
            </div>
            <p className={`mt-2 text-2xl font-bold tracking-tight ${c.tone}`}>{money(c.planned)}</p>
            <p className="mt-1 text-xs text-muted">
              {t("realized")}: {money(c.realized)}
            </p>
          </div>
        ))}
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="month" value={month} />
        <select name="type" defaultValue={type ?? ""} aria-label={t("form.type")} className={`${inputCls} sm:w-auto`}>
          <option value="">{t("allTypes")}</option>
          <option value="income">{t("income")}</option>
          <option value="expense">{t("expense")}</option>
        </select>
        <select name="status" defaultValue={status ?? ""} aria-label={t("form.status")} className={`${inputCls} sm:w-auto`}>
          <option value="">{t("allStatuses")}</option>
          <option value="pending">{t("pending")}</option>
          <option value="paid">{t("paid")}</option>
        </select>
        <button type="submit" className={btnGhostCls}>
          {t("filter")}
        </button>
      </form>

      <section className={`${cardCls} overflow-x-auto`}>
        {rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{t("empty")}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted">
              <tr>
                <th className="pb-2 pr-4">{t("colDate")}</th>
                <th className="pb-2 pr-4">{t("colTitle")}</th>
                <th className="pb-2 pr-4">{t("colCategory")}</th>
                <th className="pb-2 pr-4 text-right">{t("colAmount")}</th>
                <th className="pb-2 pr-4">{t("colStatus")}</th>
                <th className="pb-2">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => {
                const overdue = r.status === "pending" && r.dueDate < today;
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap py-3 pr-4">{formatDate(r.dueDate, locale)}</td>
                    <td className="py-3 pr-4">
                      <div className="font-medium">{r.title}</div>
                      {r.propertyName && <div className="text-xs text-primary">{r.propertyName}</div>}
                      {r.source !== "manual" && (
                        <div className="text-xs text-muted">
                          {r.source === "recurring" ? t("sourceRecurring") : t("sourceInstallment")}
                        </div>
                      )}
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
                      {r.status === "paid" ? (
                        <span className={`${pillCls} bg-success/10 text-success`}>{t("paid")}</span>
                      ) : overdue ? (
                        <span className={`${pillCls} bg-danger/10 text-danger`}>{t("overdue")}</span>
                      ) : (
                        <span className={`${pillCls} bg-warning/10 text-warning`}>{t("pending")}</span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <form action={togglePaidAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className={btnGhostCls}>
                            {r.status === "paid" ? t("markPending") : t("markPaid")}
                          </button>
                        </form>
                        <Link href={`/transactions/${r.id}`} className={btnGhostCls}>
                          {t("edit")}
                        </Link>
                        <form action={deleteTransactionAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <ConfirmButton message={t("confirmDelete")} className={btnGhostCls}>
                            {t("delete")}
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
