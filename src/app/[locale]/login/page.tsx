import { BarChart3, BellRing, Repeat } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { APP_NAME, Logo } from "@/components/Logo";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  if (await getCurrentUser()) redirect({ href: "/dashboard", locale: await getLocale() });
  const t = await getTranslations("login");
  const features = [
    { icon: Repeat, text: t("f1") },
    { icon: BarChart3, text: t("f2") },
    { icon: BellRing, text: t("f3") },
  ];
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#15183d] via-[#262a7a] to-[#5b3fd1] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />
        <Logo onDark />
        <div className="relative space-y-8">
          <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight">{t("tagline")}</h2>
          <ul className="space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-indigo-100">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon size={17} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-indigo-200/70">{APP_NAME}</p>
      </section>

      <section className="flex flex-col px-6 py-6">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <Logo />
          </span>
          <span className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitch />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
            <p className="mb-6 mt-1.5 text-sm text-muted">{t("subtitle")}</p>
            {(reason === "idle" || reason === "expired") && (
              <p role="status" className="mb-4 rounded-lg border border-border bg-card px-3 py-2 text-sm">
                {reason === "idle" ? t("signedOutIdle") : t("signedOutExpired")}
              </p>
            )}
            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
