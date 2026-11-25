import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NavLinks, type NavItem } from "@/components/NavLinks";
import { btnGhostCls } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { logoutAction } from "./actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const t = await getTranslations("nav");

  const items: NavItem[] = [
    { href: "/dashboard", label: t("dashboard") },
    { href: "/transactions", label: t("transactions") },
    { href: "/categories", label: t("categories") },
  ];
  if (user.role === "admin") items.push({ href: "/admin/users", label: t("adminUsers") });

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-border bg-card p-4 md:w-60 md:border-b-0 md:border-r">
        <span className="text-xl font-semibold text-primary">Accountant</span>
        <NavLinks items={items} />
        <div className="mt-auto flex flex-col gap-3">
          <LanguageSwitcher />
          <p className="truncate text-xs text-muted">{user.username}</p>
          <form action={logoutAction}>
            <button type="submit" className={`${btnGhostCls} w-full`}>
              {t("logout")}
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
