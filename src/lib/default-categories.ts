export type DefaultCategory = { name: { tr: string; en: string }; type: "income" | "expense"; color: string };

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: { tr: "Maaş", en: "Salary" }, type: "income", color: "#16a34a" },
  { name: { tr: "Kira Geliri", en: "Rental Income" }, type: "income", color: "#0d9488" },
  { name: { tr: "Diğer Gelir", en: "Other Income" }, type: "income", color: "#65a30d" },
  { name: { tr: "Kira", en: "Rent" }, type: "expense", color: "#dc2626" },
  { name: { tr: "Faturalar", en: "Bills" }, type: "expense", color: "#ea580c" },
  { name: { tr: "Market", en: "Groceries" }, type: "expense", color: "#d97706" },
  { name: { tr: "Aidat", en: "Maintenance Fee" }, type: "expense", color: "#7c3aed" },
  { name: { tr: "Sigorta", en: "Insurance" }, type: "expense", color: "#2563eb" },
  { name: { tr: "Vergi", en: "Taxes" }, type: "expense", color: "#475569" },
  { name: { tr: "Ulaşım", en: "Transport" }, type: "expense", color: "#0891b2" },
  { name: { tr: "Diğer Gider", en: "Other Expense" }, type: "expense", color: "#64748b" },
];
