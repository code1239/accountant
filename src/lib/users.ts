import bcrypt from "bcryptjs";
import type { Db } from "@/db";
import { categories, users } from "@/db/schema";
import { DEFAULT_CATEGORIES } from "./default-categories";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export type NewUser = {
  username: string;
  password: string;
  email?: string | null;
  role?: "admin" | "user";
  locale?: "tr" | "en";
};

/** Creates a user together with their default categories. */
export async function createUserWithDefaults(db: Db, input: NewUser) {
  const passwordHash = await hashPassword(input.password);
  const locale = input.locale ?? "tr";
  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        username: input.username.trim().toLowerCase(),
        passwordHash,
        email: input.email ?? null,
        role: input.role ?? "user",
        locale,
      })
      .returning();
    await tx.insert(categories).values(
      DEFAULT_CATEGORIES.map((c) => ({
        userId: user.id,
        name: c.name[locale],
        type: c.type,
        color: c.color,
      })),
    );
    return user;
  });
}
