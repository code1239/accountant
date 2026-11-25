"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, createUserWithDefaults } from "@/lib/users";
import { requireAdmin } from "@/lib/session";

export type ActionState = { ok?: boolean; error?: "invalid" | "exists" | "generic" };

function revalidateUsers() {
  revalidatePath("/[locale]/admin/users", "page");
}

const passwordSchema = z.string().min(10).max(200);

const createSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(64).regex(/^[a-z0-9._-]+$/),
  password: passwordSchema,
  email: z.union([z.literal(""), z.string().trim().email().max(255)]),
  role: z.enum(["admin", "user"]),
  locale: z.enum(["tr", "en"]),
});

function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return (err?.code ?? err?.cause?.code) === "23505";
}

export async function createUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const { username, password, email, role, locale } = parsed.data;
  try {
    await createUserWithDefaults(db, { username, password, email: email || null, role, locale });
  } catch (e) {
    return { error: isUniqueViolation(e) ? "exists" : "generic" };
  }
  revalidateUsers();
  return { ok: true };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = z.string().uuid().safeParse(formData.get("id"));
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!id.success || !password.success) return { error: "invalid" };
  await db.update(users).set({ passwordHash: await hashPassword(password.data) }).where(eq(users.id, id.data));
  revalidateUsers();
  return { ok: true };
}

export async function toggleActiveAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = z.string().uuid().safeParse(formData.get("id"));
  // An admin cannot deactivate their own account.
  if (!id.success || id.data === admin.id) return;
  const [target] = await db.select({ isActive: users.isActive }).from(users).where(eq(users.id, id.data));
  if (!target) return;
  await db.update(users).set({ isActive: !target.isActive }).where(eq(users.id, id.data));
  revalidateUsers();
}
