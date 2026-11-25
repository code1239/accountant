import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { cardCls } from "@/components/ui";
import { listProperties } from "@/db/queries/properties";
import { getTransaction, listCategories } from "@/db/queries/transactions";
import { requireUser } from "@/lib/session";
import { TransactionForm } from "../TransactionForm";

export default async function EditTransactionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const tx = await getTransaction(user.id, id);
  if (!tx) notFound();
  const t = await getTranslations("transactions");
  const categories = await listCategories(user.id);
  const properties = await listProperties(user.id);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("editTitle")}</h1>
      <div className={cardCls}>
        <TransactionForm
          categories={categories.map((c) => ({ id: c.id, name: c.name, type: c.type }))}
          properties={properties.map((p) => ({ id: p.id, name: p.name }))}
          cancelHref={`/transactions?month=${tx.dueDate.slice(0, 7)}`}
          initial={{
            id: tx.id,
            type: tx.type,
            title: tx.title,
            categoryId: tx.categoryId ?? "",
            propertyId: tx.propertyId ?? "",
            amount: tx.amount,
            dueDate: tx.dueDate,
            status: tx.status,
            note: tx.note ?? "",
          }}
        />
      </div>
    </div>
  );
}
