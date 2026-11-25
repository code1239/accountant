"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { revalidateApp } from "@/lib/revalidate";
import { requireUser } from "@/lib/session";

export type CategoryState = { ok?: boolean; error?: "invalid" };

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const name = z.string().trim().min(1).max(80);

export async function createCategoryAction(_prev: CategoryState, formData: FormData): Promise<CategoryState> {
  const user = await requireUser();
  const parsed = z
    .object({ name, color, type: z.enum(["income", "expense"]) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  await db.insert(categories).values({ ...parsed.data, userId: user.id });
  revalidateApp();
  return { ok: true };
}

export async function updateCategoryAction(_prev: CategoryState, formData: FormData): Promise<CategoryState> {
  const user = await requireUser();
  const parsed = z.object({ id: z.string().uuid(), name, color }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const { id, ...values } = parsed.data;
  await db
    .update(categories)
    .set(values)
    .where(and(eq(categories.id, id), eq(categories.userId, user.id)));
  revalidateApp();
  return { ok: true };
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await db.delete(categories).where(and(eq(categories.id, id.data), eq(categories.userId, user.id)));
  revalidateApp();
}
