import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { cardCls } from "@/components/ui";
import { listProperties } from "@/db/queries/properties";
import { getRule } from "@/db/queries/rules";
import { listCategories } from "@/db/queries/transactions";
import { monthNames } from "@/lib/month-names";
import { requireUser } from "@/lib/session";
import { RuleForm } from "../RuleForm";

export default async function EditRulePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const rule = await getRule(user.id, id);
  if (!rule) notFound();
  const locale = await getLocale();
  const t = await getTranslations("recurring");
  const categories = await listCategories(user.id);
  const properties = await listProperties(user.id);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("editTitle")}</h1>
      <div className={cardCls}>
        <RuleForm
          categories={categories.map((c) => ({ id: c.id, name: c.name, type: c.type }))}
          properties={properties.map((p) => ({ id: p.id, name: p.name }))}
          monthNames={monthNames(locale)}
          initial={{
            id: rule.id,
            type: rule.type,
            title: rule.title,
            categoryId: rule.categoryId ?? "",
            propertyId: rule.propertyId ?? "",
            amount: rule.amount,
            frequency: rule.frequency,
            dayOfMonth: String(rule.dayOfMonth),
            monthOfYear: String(rule.monthOfYear ?? 1),
            startDate: rule.startDate,
            endDate: rule.endDate ?? "",
            isActive: rule.isActive,
          }}
        />
      </div>
    </div>
  );
}
