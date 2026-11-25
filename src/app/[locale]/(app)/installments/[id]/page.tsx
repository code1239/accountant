import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { cardCls } from "@/components/ui";
import { getPlan } from "@/db/queries/installments";
import { listCategories } from "@/db/queries/transactions";
import { requireUser } from "@/lib/session";
import { PlanForm } from "../PlanForm";

export default async function EditPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const plan = await getPlan(user.id, id);
  if (!plan) notFound();
  const t = await getTranslations("installments");
  const categories = (await listCategories(user.id)).filter((c) => c.type === "expense");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("editTitle")}</h1>
      <div className={cardCls}>
        <PlanForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          initial={{
            id: plan.id,
            title: plan.title,
            categoryId: plan.categoryId ?? "",
            totalAmount: plan.totalAmount,
            installmentCount: String(plan.installmentCount),
            startDate: plan.startDate,
            dayOfMonth: String(plan.dayOfMonth),
          }}
        />
      </div>
    </div>
  );
}
