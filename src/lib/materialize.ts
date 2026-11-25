import { and, eq, gte } from "drizzle-orm";
import type { Db } from "@/db";
import {
  transactions,
  type InstallmentPlan,
  type RecurringRule,
} from "@/db/schema";
import { makeDate, shiftMonth } from "./dates";
import { installmentDates, splitInstallments } from "./installments";
import { generateOccurrences, skipOccupiedPeriods } from "./recurrence";

/** How many months ahead recurring rows are generated. */
export const HORIZON_MONTHS = 12;

/** Works with the db client and with a transaction handle. */
export type Executor = Pick<Db, "select" | "insert" | "update" | "delete">;

function horizonEnd(today: string): string {
  const [y, m] = shiftMonth(today.slice(0, 7), HORIZON_MONTHS).split("-").map(Number);
  return makeDate(y, m, 31);
}

/** Removes rows that are safe to regenerate: pending, never hand-edited, from this month on. */
export async function removeRegenerableRuleRows(db: Executor, rule: Pick<RecurringRule, "id" | "userId">, today: string) {
  await db
    .delete(transactions)
    .where(
      and(
        eq(transactions.userId, rule.userId),
        eq(transactions.ruleId, rule.id),
        eq(transactions.status, "pending"),
        eq(transactions.isOverridden, false),
        gte(transactions.dueDate, `${today.slice(0, 7)}-01`),
      ),
    );
}

/**
 * Generates transaction rows for a recurring rule up to the horizon.
 * rebuild=true (after create/edit) first drops regenerable rows; paid or hand-edited rows are kept
 * and their period is not generated twice. rebuild=false (daily cron) only adds missing periods.
 */
export async function syncRuleTransactions(db: Executor, rule: RecurringRule, today: string, rebuild = true) {
  const monthStart = `${today.slice(0, 7)}-01`;
  if (rebuild) await removeRegenerableRuleRows(db, rule, today);
  if (!rule.isActive) return;

  const existing = await db
    .select({ dueDate: transactions.dueDate })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, rule.userId),
        eq(transactions.ruleId, rule.id),
        gte(transactions.dueDate, monthStart),
      ),
    );

  const dates = skipOccupiedPeriods(
    generateOccurrences(rule, monthStart, horizonEnd(today)),
    existing.map((r) => r.dueDate),
    rule.frequency,
  );
  if (dates.length === 0) return;

  await db
    .insert(transactions)
    .values(
      dates.map((dueDate) => ({
        userId: rule.userId,
        type: rule.type,
        title: rule.title,
        categoryId: rule.categoryId,
        propertyId: rule.propertyId,
        amount: rule.amount,
        dueDate,
        status: "pending" as const,
        source: "recurring" as const,
        ruleId: rule.id,
      })),
    )
    .onConflictDoNothing({ target: [transactions.ruleId, transactions.dueDate] });
}

/** Creates all installment rows of a plan (expenses). */
export async function createInstallmentRows(db: Executor, plan: InstallmentPlan) {
  const amounts = splitInstallments(plan.totalAmount, plan.installmentCount);
  const dates = installmentDates(plan.startDate, plan.dayOfMonth, plan.installmentCount);
  await db.insert(transactions).values(
    amounts.map((amount, i) => ({
      userId: plan.userId,
      type: "expense" as const,
      title: `${plan.title} (${i + 1}/${plan.installmentCount})`,
      categoryId: plan.categoryId,
      amount,
      dueDate: dates[i],
      status: "pending" as const,
      source: "installment" as const,
      installmentPlanId: plan.id,
      installmentNo: i + 1,
    })),
  );
}
