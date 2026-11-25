"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher({ variant = "default" }: { variant?: "default" | "sidebar" }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const idle = variant === "sidebar" ? "text-sidebar-foreground hover:bg-sidebar-active" : "text-muted hover:text-primary";
  return (
    <div className="flex gap-1 text-xs">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => router.replace(pathname, { locale: l })}
          aria-pressed={l === locale}
          className={
            "rounded-lg px-2.5 py-1.5 font-semibold uppercase transition " +
            (l === locale ? "bg-primary text-primary-foreground" : idle)
          }
        >
          {l}
        </button>
      ))}
    </div>
  );
}
