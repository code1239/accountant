import { and, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { transactions } from "@/db/schema";
import { makeDate } from "@/lib/dates";

export type MonthTotal = { month: string; income: number; expense: number };

/** Planned income and expense (in cents) per month, for the months fromMonth..toMonth ("YYYY-MM"). */
export async function monthlyTotals(userId: string, fromMonth: string, toMonth: string): Promise<MonthTotal[]> {
  const [ty, tm] = toMonth.split("-").map(Number);
  const month = sql<string>`to_char(${transactions.dueDate}, 'YYYY-MM')`;
  const rows = await db
    .select({
      month,
      type: transactions.type,
      cents: sql<string>`coalesce(sum(round(${transactions.amount} * 100)), 0)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.dueDate, `${fromMonth}-01`),
        lte(transactions.dueDate, makeDate(ty, tm, 31)),
      ),
    )
    .groupBy(month, transactions.type);

  const byMonth = new Map<string, MonthTotal>();
  for (const r of rows) {
    const entry = byMonth.get(r.month) ?? { month: r.month, income: 0, expense: 0 };
    entry[r.type] = Number(r.cents);
    byMonth.set(r.month, entry);
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}
