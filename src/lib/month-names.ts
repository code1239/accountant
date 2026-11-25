/** Localized month names, January first. */
export function monthNames(locale: string): string[] {
  const fmt = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, i) => fmt.format(new Date(Date.UTC(2000, i, 1))));
}
