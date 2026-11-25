import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";
import { LOGIN_WINDOW_MINUTES } from "@/lib/login-limit";

const windowStart = sql`now() - make_interval(mins => ${LOGIN_WINDOW_MINUTES})`;

/** Failed attempts within the window, for this username and for this IP. */
export async function recentFailures(username: string, ip: string) {
  const [[byUser], [byIp]] = await Promise.all([
    db
      .select({ n: count() })
      .from(loginAttempts)
      .where(and(eq(loginAttempts.username, username), gte(loginAttempts.createdAt, windowStart))),
    db
      .select({ n: count() })
      .from(loginAttempts)
      .where(and(eq(loginAttempts.ip, ip), gte(loginAttempts.createdAt, windowStart))),
  ]);
  return { username: byUser?.n ?? 0, ip: byIp?.n ?? 0 };
}

export async function recordFailure(username: string, ip: string) {
  await db.insert(loginAttempts).values({ username, ip });
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, sql`now() - interval '1 day'`));
}

/** A successful sign-in clears that username's failures. */
export async function clearFailures(username: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.username, username));
}
