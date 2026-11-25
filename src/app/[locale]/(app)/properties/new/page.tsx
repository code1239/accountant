import { getTranslations } from "next-intl/server";
import { cardCls } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { PropertyForm } from "../PropertyForm";

export default async function NewPropertyPage() {
  await requireUser();
  const t = await getTranslations("properties");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("newTitle")}</h1>
      <div className={cardCls}>
        <PropertyForm initial={{ name: "", address: "", tenantName: "", tenantPhone: "", notes: "" }} />
      </div>
    </div>
  );
}
