"use server";

import { and, eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { db } from "@/db";
import { propertyBelongsToUser } from "@/db/queries/properties";
import { categoryBelongsToUser, getTransaction } from "@/db/queries/transactions";
import { transactions } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { revalidateApp } from "@/lib/revalidate";
import { requireUser } from "@/lib/session";
import { amountSchema, dateSchema, uuidOrEmpty } from "@/lib/validation";

export type TxState = { error?: "invalid" | "category" | "property" | "notFound" };

const txSchema = z.object({
  type: z.enum(["income", "expense"]),
  title: z.string().trim().min(1).max(160),
  categoryId: uuidOrEmpty,
  propertyId: uuidOrEmpty.optional(),
  amount: amountSchema,
  dueDate: dateSchema,
  status: z.enum(["pending", "paid"]),
  note: z.string().trim().max(1000),
});

export async function saveTransactionAction(_prev: TxState, formData: FormData): Promise<TxState> {
  const user = await requireUser();
  const parsed = txSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const d = parsed.data;
  if (d.categoryId && !(await categoryBelongsToUser(user.id, d.categoryId, d.type))) {
    return { error: "category" };
  }

  if (d.propertyId && !(await propertyBelongsToUser(user.id, d.propertyId))) return { error: "property" };

  const idParse = z.string().uuid().safeParse(formData.get("id"));
  const base = {
    type: d.type,
    title: d.title,
    categoryId: d.categoryId || null,
    propertyId: d.propertyId || null,
    amount: d.amount,
    dueDate: d.dueDate,
    status: d.status,
    note: d.note || null,
  };

  if (idParse.success) {
    const existing = await getTransaction(user.id, idParse.data);
    if (!existing) return { error: "notFound" };
    const paidAt = d.status === "paid" ? (existing.paidAt ?? new Date()) : null;
    await db
      .update(transactions)
      .set({ ...base, paidAt, isOverridden: existing.source !== "manual" ? true : existing.isOverridden })
      .where(and(eq(transactions.id, existing.id), eq(transactions.userId, user.id)));
  } else {
    await db.insert(transactions).values({
      ...base,
      userId: user.id,
      source: "manual",
      paidAt: d.status === "paid" ? new Date() : null,
    });
  }

  revalidateApp();
  redirect({
    href: { pathname: "/transactions", query: { month: d.dueDate.slice(0, 7) } },
    locale: await getLocale(),
  });
  return {};
}

export async function togglePaidAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const tx = await getTransaction(user.id, id.data);
  if (!tx) return;
  const paying = tx.status === "pending";
  await db
    .update(transactions)
    .set({ status: paying ? "paid" : "pending", paidAt: paying ? new Date() : null })
    .where(and(eq(transactions.id, tx.id), eq(transactions.userId, user.id)));
  revalidateApp();
}

export async function deleteTransactionAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await db.delete(transactions).where(and(eq(transactions.id, id.data), eq(transactions.userId, user.id)));
  revalidateApp();
}
