"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function ThemeToggle({ initial, variant = "default" }: { initial: "light" | "dark"; variant?: "default" | "sidebar" }) {
  const t = useTranslations("common");
  const [theme, setTheme] = useState(initial);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.cookie = "theme=" + next + "; path=/; max-age=31536000; samesite=lax";
  }

  const style =
    variant === "sidebar"
      ? "text-sidebar-foreground hover:bg-sidebar-active"
      : "border border-border bg-card text-muted hover:text-primary";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("toggleTheme")}
      title={t("toggleTheme")}
      className={"inline-flex h-8 w-8 items-center justify-center rounded-lg transition " + style}
    >
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
