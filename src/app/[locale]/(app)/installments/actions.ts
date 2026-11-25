"use server";

import { and, eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { db } from "@/db";
import { getPlan } from "@/db/queries/installments";
import { categoryBelongsToUser } from "@/db/queries/transactions";
import { installmentPlans, transactions } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { createInstallmentRows } from "@/lib/materialize";
import { revalidateApp } from "@/lib/revalidate";
import { requireUser } from "@/lib/session";
import { amountSchema, dateSchema, uuidOrEmpty } from "@/lib/validation";

export type PlanState = { error?: "invalid" | "category" | "notFound" };

const createSchema = z.object({
  title: z.string().trim().min(1).max(160),
  categoryId: uuidOrEmpty,
  totalAmount: amountSchema,
  installmentCount: z.string().regex(/^\d{1,2}$/).transform(Number).pipe(z.number().int().min(2).max(60)),
  startDate: dateSchema,
  dayOfMonth: z.string().regex(/^\d{1,2}$/).transform(Number).pipe(z.number().int().min(1).max(31)),
});

const editSchema = z.object({
  title: z.string().trim().min(1).max(160),
  categoryId: uuidOrEmpty,
});

export async function savePlanAction(_prev: PlanState, formData: FormData): Promise<PlanState> {
  const user = await requireUser();
  const idParse = z.string().uuid().safeParse(formData.get("id"));
  const raw = Object.fromEntries(formData);

  if (idParse.success) {
    // Editing only changes the label and category; amounts and dates are fixed once created.
    const parsed = editSchema.safeParse(raw);
    if (!parsed.success) return { error: "invalid" };
    const d = parsed.data;
    if (d.categoryId && !(await categoryBelongsToUser(user.id, d.categoryId, "expense"))) {
      return { error: "category" };
    }
    const plan = await getPlan(user.id, idParse.data);
    if (!plan) return { error: "notFound" };

    await db.transaction(async (tx) => {
      await tx
        .update(installmentPlans)
        .set({ title: d.title, categoryId: d.categoryId || null })
        .where(and(eq(installmentPlans.id, plan.id), eq(installmentPlans.userId, user.id)));
      const rows = await tx
        .select({ id: transactions.id, installmentNo: transactions.installmentNo })
        .from(transactions)
        .where(and(eq(transactions.installmentPlanId, plan.id), eq(transactions.userId, user.id)));
      for (const row of rows) {
        await tx
          .update(transactions)
          .set({ title: `${d.title} (${row.installmentNo}/${plan.installmentCount})`, categoryId: d.categoryId || null })
          .where(and(eq(transactions.id, row.id), eq(transactions.userId, user.id)));
      }
    });
  } else {
    const parsed = createSchema.safeParse(raw);
    if (!parsed.success) return { error: "invalid" };
    const d = parsed.data;
    if (d.categoryId && !(await categoryBelongsToUser(user.id, d.categoryId, "expense"))) {
      return { error: "category" };
    }
    await db.transaction(async (tx) => {
      const [plan] = await tx
        .insert(installmentPlans)
        .values({
          userId: user.id,
          title: d.title,
          categoryId: d.categoryId || null,
          totalAmount: d.totalAmount,
          installmentCount: d.installmentCount,
          startDate: d.startDate,
          dayOfMonth: d.dayOfMonth,
        })
        .returning();
      await createInstallmentRows(tx, plan);
    });
  }

  revalidateApp();
  redirect({ href: "/installments", locale: await getLocale() });
  return {};
}

export async function deletePlanAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const plan = await getPlan(user.id, id.data);
  if (!plan) return;
  await db.transaction(async (tx) => {
    // Unpaid installments go away; paid ones stay as history (their plan link becomes NULL).
    await tx
      .delete(transactions)
      .where(
        and(
          eq(transactions.userId, user.id),
          eq(transactions.installmentPlanId, plan.id),
          eq(transactions.status, "pending"),
        ),
      );
    await tx.delete(installmentPlans).where(and(eq(installmentPlans.id, plan.id), eq(installmentPlans.userId, user.id)));
  });
  revalidateApp();
}
