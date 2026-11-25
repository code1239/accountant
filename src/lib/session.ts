import { eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { redirect } from "@/i18n/navigation";

/** Current user from the database (so deactivation and role changes apply immediately). */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [user] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  return user && user.isActive ? user : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect({ href: "/login", locale: await getLocale() });
  return user!;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect({ href: "/dashboard", locale: await getLocale() });
  return user;
}
