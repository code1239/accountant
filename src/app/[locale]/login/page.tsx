import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { cardCls } from "@/components/ui";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect({ href: "/dashboard", locale: await getLocale() });
  const t = await getTranslations("login");
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xl font-semibold text-primary">Accountant</span>
          <LanguageSwitcher />
        </div>
        <div className={cardCls}>
          <h1 className="text-lg font-semibold">{t("title")}</h1>
          <p className="mb-5 mt-1 text-sm text-muted">{t("subtitle")}</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
