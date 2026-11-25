import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { properties, recurringRules } from "@/db/schema";

export async function listProperties(userId: string, includeArchived = false) {
  return db
    .select()
    .from(properties)
    .where(and(eq(properties.userId, userId), includeArchived ? undefined : isNull(properties.archivedAt)))
    .orderBy(asc(properties.name));
}

export async function getProperty(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.userId, userId), eq(properties.id, id)))
    .limit(1);
  return row ?? null;
}

/** A property id is valid for a user only if it belongs to them. */
export async function propertyBelongsToUser(userId: string, propertyId: string) {
  return Boolean(await getProperty(userId, propertyId));
}

/** Active recurring rules tied to a property (used to show the monthly rent). */
export async function listPropertyRules(userId: string) {
  return db
    .select({
      propertyId: recurringRules.propertyId,
      type: recurringRules.type,
      amount: recurringRules.amount,
      frequency: recurringRules.frequency,
    })
    .from(recurringRules)
    .where(and(eq(recurringRules.userId, userId), eq(recurringRules.isActive, true)));
}
