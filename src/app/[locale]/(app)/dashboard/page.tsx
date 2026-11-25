import { Check, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { CategoryDonut, type DonutSlice } from "@/components/charts/CategoryDonut";
import { MonthlyBars, type MonthlyPoint } from "@/components/charts/MonthlyBars";
import { btnCls, btnGhostCls, cardCls } from "@/components/ui";
import { monthlyTotals } from "@/db/queries/dashboard";
import { listTransactions } from "@/db/queries/transactions";
import { Link } from "@/i18n/navigation";
import { addDays, diffDays, formatDate, formatMonth, makeDate, shiftMonth, todayIn } from "@/lib/dates";
import { formatMoney, fromCents, toCents } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { togglePaidAction } from "../transactions/actions";

type Row = Awaited<ReturnType<typeof listTransactions>>[number];

export default async function DashboardPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("dashboard");
  const tf = await getTranslations("transactions");

  const today = todayIn();
  const month = today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const firstMonth = shiftMonth(month, -5);

  const [monthRows, overdue, upcoming, totals] = await Promise.all([
    listTransactions(user.id, { from: `${month}-01`, to: makeDate(y, m, 31) }),
    listTransactions(user.id, { from: "2000-01-01", to: addDays(today, -1), status: "pending" }),
    listTransactions(user.id, { from: today, to: addDays(today, 14), status: "pending" }),
    monthlyTotals(user.id, firstMonth, month),
  ]);

  const money = (v: string) => formatMoney(v, locale, user.currency);
  const moneyCents = (c: number) => formatMoney(fromCents(c), locale, user.currency);

  // Month summary
  const sum = (kind: "income" | "expense", paidOnly: boolean) =>
    monthRows
      .filter((r) => r.type === kind && (!paidOnly || r.status === "paid"))
      .reduce((s, r) => s + toCents(r.amount), 0);
  const plannedIncome = sum("income", false);
  const plannedExpense = sum("expense", false);
  const paidIncome = sum("income", true);
  const paidExpense = sum("expense", true);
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

  // Expense breakdown by category for this month
  const byCategory = new Map<string, DonutSlice>();
  for (const r of monthRows.filter((x) => x.type === "expense")) {
    const name = r.categoryName ?? tf("form.noCategory");
    const entry = byCategory.get(name) ?? { name, color: r.categoryColor ?? "#94a3b8", value: 0 };
    entry.value += toCents(r.amount);
    byCategory.set(name, entry);
  }
  const donut: DonutSlice[] = [...byCategory.values()]
    .sort((a, b) => b.value - a.value)
    .map((d) => ({ ...d, value: d.value / 100 }));

  // Last 6 months (missing months count as zero)
  const monthShort = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { month: "short", timeZone: "UTC" });
  const trend: MonthlyPoint[] = Array.from({ length: 6 }, (_, i) => {
    const key = shiftMonth(firstMonth, i);
    const found = totals.find((x) => x.month === key);
    const [ky, km] = key.split("-").map(Number);
    return {
      label: monthShort.format(new Date(Date.UTC(ky, km - 1, 1))),
      income: (found?.income ?? 0) / 100,
      expense: (found?.expense ?? 0) / 100,
    };
  });
  const trendHasData = trend.some((p) => p.income > 0 || p.expense > 0);

  const nothingYet = monthRows.length === 0 && overdue.length === 0 && upcoming.length === 0 && !trendHasData;

  function dueText(dueDate: string, late: boolean) {
    const d = diffDays(today, dueDate);
    if (late) return t("daysLate", { days: Math.abs(d) });
    if (d === 0) return t("dueToday");
    if (d === 1) return t("dueTomorrow");
    return t("dueIn", { days: d });
  }

  function ItemRow({ r, late }: { r: Row; late: boolean }) {
    return (
      <li className="flex items-center gap-3 py-3">
        <span
          className="h-8 w-1 shrink-0 rounded-full"
          style={{ backgroundColor: r.categoryColor ?? "var(--border)" }}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{r.title}</p>
          <p className={`text-xs ${late ? "text-danger" : "text-muted"}`}>
            {formatDate(r.dueDate, locale)} · {dueText(r.dueDate, late)}
          </p>
        </div>
        <span className={`whitespace-nowrap text-sm font-semibold ${r.type === "income" ? "text-success" : "text-danger"}`}>
          {r.type === "income" ? "+" : "-"}
          {money(r.amount)}
        </span>
        <form action={togglePaidAction}>
          <input type="hidden" name="id" value={r.id} />
          <button
            type="submit"
            aria-label={tf("markPaid")}
            title={tf("markPaid")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition hover:border-success hover:text-success"
          >
            <Check size={15} />
          </button>
        </form>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("welcome", { name: user.username })}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle", { month: formatMonth(month, locale) })}</p>
      </div>

      {nothingYet ? (
        <section className={`${cardCls} py-10 text-center`}>
          <h2 className="text-lg font-semibold">{t("emptyTitle")}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">{t("emptyText")}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/transactions/new" className={btnCls}>
              {t("addTransaction")}
            </Link>
            <Link href="/recurring/new" className={btnGhostCls}>
              {t("addRecurring")}
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {cards.map((c) => (
              <div key={c.label} className={cardCls}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">{c.label}</p>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.chip}`}>
                    <c.Icon size={16} />
                  </span>
                </div>
                <p className={`mt-2 text-2xl font-bold tracking-tight ${c.tone}`}>{moneyCents(c.planned)}</p>
                <p className="mt-1 text-xs text-muted">
                  {t("realized")}: {moneyCents(c.realized)}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className={cardCls}>
              <div className="mb-1 flex items-center justify-between">
                <h2 className="font-semibold">{t("overdueTitle")}</h2>
                {overdue.length > 0 && (
                  <span className="rounded-full bg-danger/10 px-2.5 py-0.5 text-xs font-medium text-danger">
                    {overdue.length}
                  </span>
                )}
              </div>
              {overdue.length === 0 ? (
                <p className="py-4 text-sm text-muted">{t("overdueEmpty")}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {overdue.slice(0, 6).map((r) => (
                    <ItemRow key={r.id} r={r} late />
                  ))}
                </ul>
              )}
            </section>

            <section className={cardCls}>
              <div className="mb-1 flex items-center justify-between">
                <h2 className="font-semibold">{t("upcomingTitle")}</h2>
                <Link href="/transactions" className="text-xs font-medium text-primary hover:underline">
                  {t("viewAll")}
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <p className="py-4 text-sm text-muted">{t("upcomingEmpty")}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {upcoming.slice(0, 6).map((r) => (
                    <ItemRow key={r.id} r={r} late={false} />
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className={cardCls}>
              <h2 className="mb-4 font-semibold">{t("categoriesTitle")}</h2>
              {donut.length === 0 ? (
                <p className="py-4 text-sm text-muted">{t("categoriesEmpty")}</p>
              ) : (
                <CategoryDonut data={donut} locale={locale} currency={user.currency} totalLabel={t("total")} />
              )}
            </section>

            <section className={cardCls}>
              <h2 className="mb-4 font-semibold">{t("trendTitle")}</h2>
              {trendHasData ? (
                <MonthlyBars
                  data={trend}
                  locale={locale}
                  currency={user.currency}
                  incomeLabel={t("chartIncome")}
                  expenseLabel={t("chartExpense")}
                />
              ) : (
                <p className="py-4 text-sm text-muted">{t("trendEmpty")}</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
