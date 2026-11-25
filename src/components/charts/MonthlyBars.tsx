"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type MonthlyPoint = { label: string; income: number; expense: number };

type TipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ dataKey?: unknown; value?: unknown }>;
  label?: unknown;
};

export function MonthlyBars({
  data,
  locale,
  currency,
  incomeLabel,
  expenseLabel,
}: {
  data: MonthlyPoint[];
  locale: string;
  currency: string;
  incomeLabel: string;
  expenseLabel: string;
}) {
  const intl = locale === "tr" ? "tr-TR" : "en-US";
  const money = new Intl.NumberFormat(intl, { style: "currency", currency });
  const compact = new Intl.NumberFormat(intl, { notation: "compact", maximumFractionDigits: 1 });

  const series = [
    { key: "income", label: incomeLabel, color: "var(--success)" },
    { key: "expense", label: expenseLabel, color: "var(--danger)" },
  ] as const;

  function Tip({ active, payload, label }: TipProps) {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-card">
        <p className="mb-1 font-semibold capitalize">{String(label ?? "")}</p>
        {series.map((s) => {
          const item = payload.find((p) => p.dataKey === s.key);
          return (
            <p key={s.key} className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
              <span className="text-muted">{s.label}</span>
              <span className="ml-auto pl-3 font-medium">{money.format(Number(item?.value ?? 0))}</span>
            </p>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      <ul className="mb-3 flex gap-4 text-xs text-muted">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="h-64 w-full" role="img" aria-label={series.map((s) => s.label).join(" / ")}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              tickFormatter={(v: number) => compact.format(v)}
            />
            <Tooltip content={Tip} cursor={{ fill: "var(--foreground)", fillOpacity: 0.05 }} />
            <Bar dataKey="income" fill="var(--success)" barSize={14} radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" fill="var(--danger)" barSize={14} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
