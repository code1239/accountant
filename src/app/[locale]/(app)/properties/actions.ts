"use server";

import { and, eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { db } from "@/db";
import { getProperty } from "@/db/queries/properties";
import { properties } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { revalidateApp } from "@/lib/revalidate";
import { requireUser } from "@/lib/session";

export type PropertyState = { error?: "invalid" | "notFound" };

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().max(500),
  tenantName: z.string().trim().max(120),
  tenantPhone: z.string().trim().max(40),
  notes: z.string().trim().max(2000),
});

export async function savePropertyAction(_prev: PropertyState, formData: FormData): Promise<PropertyState> {
  const user = await requireUser();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const d = parsed.data;
  const values = {
    name: d.name,
    address: d.address || null,
    tenantName: d.tenantName || null,
    tenantPhone: d.tenantPhone || null,
    notes: d.notes || null,
  };

  const idParse = z.string().uuid().safeParse(formData.get("id"));
  if (idParse.success) {
    const existing = await getProperty(user.id, idParse.data);
    if (!existing) return { error: "notFound" };
    await db
      .update(properties)
      .set(values)
      .where(and(eq(properties.id, existing.id), eq(properties.userId, user.id)));
  } else {
    await db.insert(properties).values({ ...values, userId: user.id });
  }

  revalidateApp();
  redirect({ href: "/properties", locale: await getLocale() });
  return {};
}

export async function toggleArchiveAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const p = await getProperty(user.id, id.data);
  if (!p) return;
  await db
    .update(properties)
    .set({ archivedAt: p.archivedAt ? null : new Date() })
    .where(and(eq(properties.id, p.id), eq(properties.userId, user.id)));
  revalidateApp();
}

export async function deletePropertyAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  // Rules and transactions keep existing; their property link becomes NULL.
  await db.delete(properties).where(and(eq(properties.id, id.data), eq(properties.userId, user.id)));
  revalidateApp();
}
