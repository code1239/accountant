import { getTranslations } from "next-intl/server";
import { cardCls } from "@/components/ui";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser();
  const t = await getTranslations("dashboard");
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
      <div className={cardCls}>
        <p className="font-medium">{t("welcome", { name: user.username })}</p>
        <p className="mt-1 text-sm text-muted">{t("placeholder")}</p>
      </div>
    </div>
  );
}
