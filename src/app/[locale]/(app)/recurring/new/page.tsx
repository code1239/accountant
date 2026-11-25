import { getLocale, getTranslations } from "next-intl/server";
import { cardCls } from "@/components/ui";
import { listCategories } from "@/db/queries/transactions";
import { todayIn } from "@/lib/dates";
import { monthNames } from "@/lib/month-names";
import { requireUser } from "@/lib/session";
import { RuleForm } from "../RuleForm";

export default async function NewRulePage() {
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("recurring");
  const categories = await listCategories(user.id);
  const today = todayIn();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("newTitle")}</h1>
      <div className={cardCls}>
        <RuleForm
          categories={categories.map((c) => ({ id: c.id, name: c.name, type: c.type }))}
          monthNames={monthNames(locale)}
          initial={{
            type: "expense",
            title: "",
            categoryId: "",
            amount: "",
            frequency: "monthly",
            dayOfMonth: String(Number(today.slice(8, 10))),
            monthOfYear: String(Number(today.slice(5, 7))),
            startDate: today,
            endDate: "",
            isActive: true,
          }}
        />
      </div>
    </div>
  );
}
