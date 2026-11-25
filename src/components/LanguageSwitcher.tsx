"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="flex gap-1 text-xs">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => router.replace(pathname, { locale: l })}
          aria-pressed={l === locale}
          className={`rounded px-2 py-1 font-medium uppercase ${
            l === locale ? "bg-primary text-primary-foreground" : "text-muted hover:bg-foreground/5"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
