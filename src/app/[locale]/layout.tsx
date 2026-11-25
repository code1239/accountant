import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { getTheme } from "@/lib/theme";
import "../globals.css";

const font = Plus_Jakarta_Sans({ variable: "--font-sans-app", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "Accountant", template: "%s | Accountant" },
  description: "Income and expense tracker",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const theme = await getTheme();
  return (
    <html lang={locale} data-theme={theme} suppressHydrationWarning className={font.variable + " h-full antialiased"}>
      <body className="min-h-full">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
