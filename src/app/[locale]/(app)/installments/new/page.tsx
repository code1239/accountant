import { getTranslations } from "next-intl/server";
import { cardCls } from "@/components/ui";
import { listCategories } from "@/db/queries/transactions";
import { todayIn } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { PlanForm } from "../PlanForm";

export default async function NewPlanPage() {
  const user = await requireUser();
  const t = await getTranslations("installments");
  const categories = (await listCategories(user.id)).filter((c) => c.type === "expense");
  const today = todayIn();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("newTitle")}</h1>
      <div className={cardCls}>
        <PlanForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          initial={{
            title: "",
            categoryId: "",
            totalAmount: "",
            installmentCount: "12",
            startDate: today,
            dayOfMonth: String(Number(today.slice(8, 10))),
          }}
        />
      </div>
    </div>
  );
}
