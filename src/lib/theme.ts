import { cookies } from "next/headers";

export type Theme = "light" | "dark";

/** Light is the default; only an explicit "dark" cookie switches it. */
export async function getTheme(): Promise<Theme> {
  const value = (await cookies()).get("theme")?.value;
  return value === "dark" ? "dark" : "light";
}
