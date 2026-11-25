import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { categories, properties, transactions } from "@/db/schema";

export type TxFilters = {
  from: string;
  to: string;
  type?: "income" | "expense";
  status?: "pending" | "paid";
  categoryId?: string;
  propertyId?: string;
};

/** Every query takes userId: rows of other users are never reachable. */
export async function listTransactions(userId: string, f: TxFilters) {
  return db
    .select({
      id: transactions.id,
      type: transactions.type,
      title: transactions.title,
      amount: transactions.amount,
      dueDate: transactions.dueDate,
      status: transactions.status,
      source: transactions.source,
      note: transactions.note,
      categoryId: transactions.categoryId,
      categoryName: categories.name,
      categoryColor: categories.color,
      propertyId: transactions.propertyId,
      propertyName: properties.name,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .leftJoin(properties, eq(transactions.propertyId, properties.id))
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.dueDate, f.from),
        lte(transactions.dueDate, f.to),
        f.type ? eq(transactions.type, f.type) : undefined,
        f.status ? eq(transactions.status, f.status) : undefined,
        f.categoryId ? eq(transactions.categoryId, f.categoryId) : undefined,
        f.propertyId ? eq(transactions.propertyId, f.propertyId) : undefined,
      ),
    )
    .orderBy(asc(transactions.dueDate), asc(transactions.title));
}

export async function getTransaction(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), eq(transactions.id, id)))
    .limit(1);
  return row ?? null;
}

export async function listCategories(userId: string) {
  return db
    .select()
    .from(categories)
    .where(eq(categories.userId, userId))
    .orderBy(asc(categories.type), asc(categories.name));
}

/** A category id is valid for a user only if it belongs to them (and matches the type, if given). */
export async function categoryBelongsToUser(userId: string, categoryId: string, type?: "income" | "expense") {
  const [row] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(
      and(
        eq(categories.id, categoryId),
        eq(categories.userId, userId),
        type ? eq(categories.type, type) : undefined,
      ),
    )
    .limit(1);
  return Boolean(row);
}
