import { LogOut } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { IdleTimeout } from "@/components/IdleTimeout";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { NavLinks, type NavItem } from "@/components/NavLinks";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { requireUser } from "@/lib/session";
import { logoutAction } from "./actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const t = await getTranslations("nav");

  const items: NavItem[] = [
    { href: "/dashboard", label: t("dashboard") },
    { href: "/transactions", label: t("transactions") },
    { href: "/recurring", label: t("recurring") },
    { href: "/installments", label: t("installments") },
    { href: "/properties", label: t("properties") },
    { href: "/categories", label: t("categories") },
  ];
  if (user.role === "admin") items.push({ href: "/admin/users", label: t("adminUsers") });

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <IdleTimeout />
      <aside className="flex shrink-0 flex-col gap-8 bg-sidebar p-5 md:sticky md:top-0 md:h-screen md:w-64">
        <Logo onDark />
        <NavLinks items={items} />
        <div className="mt-auto flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <LanguageSwitcher variant="sidebar" />
            <ThemeSwitch variant="sidebar" />
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-sidebar-active p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-primary-foreground">
              {user.username.charAt(0)}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-white">{user.username}</p>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label={t("logout")}
                title={t("logout")}
                className="rounded-lg p-1.5 text-sidebar-foreground transition hover:bg-sidebar-active hover:text-white"
              >
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-10">{children}</main>
    </div>
  );
}
