import { getTheme } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

export async function ThemeSwitch({ variant }: { variant?: "default" | "sidebar" }) {
  return <ThemeToggle initial={await getTheme()} variant={variant} />;
}
