import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, installmentPlans, transactions } from "@/db/schema";

/** Plans of a user with payment progress computed from their installment rows. */
export async function listPlans(userId: string) {
  return db
    .select({
      id: installmentPlans.id,
      title: installmentPlans.title,
      totalAmount: installmentPlans.totalAmount,
      installmentCount: installmentPlans.installmentCount,
      startDate: installmentPlans.startDate,
      dayOfMonth: installmentPlans.dayOfMonth,
      categoryName: categories.name,
      categoryColor: categories.color,
      paidCount: sql<number>`count(${transactions.id}) filter (where ${transactions.status} = 'paid')`.mapWith(Number),
      paidAmount: sql<string>`coalesce(sum(${transactions.amount}) filter (where ${transactions.status} = 'paid'), 0)`,
      nextDue: sql<string | null>`min(${transactions.dueDate}) filter (where ${transactions.status} = 'pending')`,
    })
    .from(installmentPlans)
    .leftJoin(categories, eq(installmentPlans.categoryId, categories.id))
    .leftJoin(transactions, eq(transactions.installmentPlanId, installmentPlans.id))
    .where(eq(installmentPlans.userId, userId))
    .groupBy(installmentPlans.id, categories.id)
    .orderBy(desc(installmentPlans.startDate));
}

export async function getPlan(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(installmentPlans)
    .where(and(eq(installmentPlans.userId, userId), eq(installmentPlans.id, id)))
    .limit(1);
  return row ?? null;
}
