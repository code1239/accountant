import { getTranslations } from "next-intl/server";
import { cardCls } from "@/components/ui";
import { listCategories } from "@/db/queries/transactions";
import { requireUser } from "@/lib/session";
import { CategoryRow, CreateCategoryForm } from "./CategoryForms";

export default async function CategoriesPage() {
  const user = await requireUser();
  const t = await getTranslations("categories");
  const all = await listCategories(user.id);
  const groups = [
    { title: t("incomeTitle"), items: all.filter((c) => c.type === "income") },
    { title: t("expenseTitle"), items: all.filter((c) => c.type === "expense") },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      <section className={cardCls}>
        <h2 className="mb-4 font-medium">{t("addTitle")}</h2>
        <CreateCategoryForm />
      </section>

      {groups.map((g) => (
        <section key={g.title} className={cardCls}>
          <h2 className="mb-2 font-medium">{g.title}</h2>
          {g.items.length === 0 ? (
            <p className="py-3 text-sm text-muted">{t("empty")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {g.items.map((c) => (
                <CategoryRow key={c.id} id={c.id} name={c.name} color={c.color} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
