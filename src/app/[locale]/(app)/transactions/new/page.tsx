import { getTranslations } from "next-intl/server";
import { listCategories } from "@/db/queries/transactions";
import { cardCls } from "@/components/ui";
import { listProperties } from "@/db/queries/properties";
import { todayIn } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { TransactionForm } from "../TransactionForm";

export default async function NewTransactionPage() {
  const user = await requireUser();
  const t = await getTranslations("transactions");
  const categories = await listCategories(user.id);
  const properties = await listProperties(user.id);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("newTitle")}</h1>
      <div className={cardCls}>
        <TransactionForm
          categories={categories.map((c) => ({ id: c.id, name: c.name, type: c.type }))}
          properties={properties.map((p) => ({ id: p.id, name: p.name }))}
          cancelHref="/transactions"
          initial={{
            type: "expense",
            title: "",
            categoryId: "",
            propertyId: "",
            amount: "",
            dueDate: todayIn(),
            status: "pending",
            note: "",
          }}
        />
      </div>
    </div>
  );
}
