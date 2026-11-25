"use client";

import { ArrowLeftRight, Building2, CalendarClock, LayoutDashboard, Repeat, Tags, Users } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";

export type NavHref =
  | "/dashboard"
  | "/transactions"
  | "/recurring"
  | "/installments"
  | "/properties"
  | "/categories"
  | "/admin/users";

export type NavItem = { href: NavHref; label: string };

const ICONS: Record<NavHref, typeof Users> = {
  "/dashboard": LayoutDashboard,
  "/transactions": ArrowLeftRight,
  "/recurring": Repeat,
  "/installments": CalendarClock,
  "/properties": Building2,
  "/categories": Tags,
  "/admin/users": Users,
};

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = ICONS[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition " +
              (active
                ? "bg-sidebar-active text-white"
                : "text-sidebar-foreground/80 hover:bg-sidebar-active hover:text-white")
            }
          >
            <Icon size={17} className={active ? "text-primary" : "text-sidebar-muted"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
