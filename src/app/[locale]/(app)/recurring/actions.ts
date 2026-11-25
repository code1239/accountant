"use server";

import { and, eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { db } from "@/db";
import { getRule } from "@/db/queries/rules";
import { propertyBelongsToUser } from "@/db/queries/properties";
import { categoryBelongsToUser } from "@/db/queries/transactions";
import { recurringRules } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { todayIn } from "@/lib/dates";
import { removeRegenerableRuleRows, syncRuleTransactions } from "@/lib/materialize";
import { revalidateApp } from "@/lib/revalidate";
import { requireUser } from "@/lib/session";
import { amountSchema, dateSchema, uuidOrEmpty } from "@/lib/validation";

export type RuleState = { error?: "invalid" | "category" | "dates" | "property" | "notFound" };

const ruleSchema = z.object({
  type: z.enum(["income", "expense"]),
  title: z.string().trim().min(1).max(160),
  categoryId: uuidOrEmpty,
  propertyId: uuidOrEmpty.optional(),
  amount: amountSchema,
  frequency: z.enum(["monthly", "yearly"]),
  dayOfMonth: z.string().regex(/^\d{1,2}$/).transform(Number).pipe(z.number().int().min(1).max(31)),
  monthOfYear: z.string(),
  startDate: dateSchema,
  endDate: z.union([z.literal(""), dateSchema]),
  isActive: z.string().optional(),
});

export async function saveRuleAction(_prev: RuleState, formData: FormData): Promise<RuleState> {
  const user = await requireUser();
  const parsed = ruleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const d = parsed.data;

  let monthOfYear: number | null = null;
  if (d.frequency === "yearly") {
    const m = Number(d.monthOfYear);
    if (!Number.isInteger(m) || m < 1 || m > 12) return { error: "invalid" };
    monthOfYear = m;
  }
  if (d.endDate && d.endDate < d.startDate) return { error: "dates" };
  if (d.categoryId && !(await categoryBelongsToUser(user.id, d.categoryId, d.type))) {
    return { error: "category" };
  }

  if (d.propertyId && !(await propertyBelongsToUser(user.id, d.propertyId))) return { error: "property" };

  const idParse = z.string().uuid().safeParse(formData.get("id"));
  if (idParse.success && !(await getRule(user.id, idParse.data))) return { error: "notFound" };

  const values = {
    type: d.type,
    title: d.title,
    categoryId: d.categoryId || null,
    propertyId: d.propertyId || null,
    amount: d.amount,
    frequency: d.frequency,
    dayOfMonth: d.dayOfMonth,
    monthOfYear,
    startDate: d.startDate,
    endDate: d.endDate || null,
    isActive: d.isActive === "on",
  };

  await db.transaction(async (tx) => {
    const [rule] = idParse.success
      ? await tx
          .update(recurringRules)
          .set(values)
          .where(and(eq(recurringRules.id, idParse.data), eq(recurringRules.userId, user.id)))
          .returning()
      : await tx
          .insert(recurringRules)
          .values({ ...values, userId: user.id })
          .returning();
    await syncRuleTransactions(tx, rule, todayIn());
  });

  revalidateApp();
  redirect({ href: "/recurring", locale: await getLocale() });
  return {};
}

export async function toggleRuleActiveAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const rule = await getRule(user.id, id.data);
  if (!rule) return;
  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(recurringRules)
      .set({ isActive: !rule.isActive })
      .where(and(eq(recurringRules.id, rule.id), eq(recurringRules.userId, user.id)))
      .returning();
    await syncRuleTransactions(tx, updated, todayIn());
  });
  revalidateApp();
}

export async function deleteRuleAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const rule = await getRule(user.id, id.data);
  if (!rule) return;
  await db.transaction(async (tx) => {
    // Future unpaid rows go away; history stays (its rule link becomes NULL).
    await removeRegenerableRuleRows(tx, rule, todayIn());
    await tx.delete(recurringRules).where(and(eq(recurringRules.id, rule.id), eq(recurringRules.userId, user.id)));
  });
  revalidateApp();
}
