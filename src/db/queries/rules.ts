import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, recurringRules } from "@/db/schema";

export async function listRules(userId: string) {
  return db
    .select({
      id: recurringRules.id,
      type: recurringRules.type,
      title: recurringRules.title,
      amount: recurringRules.amount,
      frequency: recurringRules.frequency,
      dayOfMonth: recurringRules.dayOfMonth,
      monthOfYear: recurringRules.monthOfYear,
      startDate: recurringRules.startDate,
      endDate: recurringRules.endDate,
      isActive: recurringRules.isActive,
      categoryName: categories.name,
      categoryColor: categories.color,
    })
    .from(recurringRules)
    .leftJoin(categories, eq(recurringRules.categoryId, categories.id))
    .where(eq(recurringRules.userId, userId))
    .orderBy(asc(recurringRules.type), asc(recurringRules.title));
}

export async function getRule(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(recurringRules)
    .where(and(eq(recurringRules.userId, userId), eq(recurringRules.id, id)))
    .limit(1);
  return row ?? null;
}
