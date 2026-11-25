import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

export default async function LocaleHome() {
  redirect({ href: "/dashboard", locale: await getLocale() });
}
