"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export type DonutSlice = { name: string; color: string; value: number };

type TipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: unknown; value?: unknown }>;
};

export function CategoryDonut({
  data,
  locale,
  currency,
  totalLabel,
}: {
  data: DonutSlice[];
  locale: string;
  currency: string;
  totalLabel: string;
}) {
  const intl = locale === "tr" ? "tr-TR" : "en-US";
  const money = new Intl.NumberFormat(intl, { style: "currency", currency });
  const percent = new Intl.NumberFormat(intl, { style: "percent", maximumFractionDigits: 0 });
  const total = data.reduce((s, d) => s + d.value, 0);

  function Tip({ active, payload }: TipProps) {
    if (!active || !payload?.length) return null;
    const p = payload[0];
    return (
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-card">
        <span className="font-semibold">{String(p.name ?? "")}</span>
        <span className="ml-3 font-medium">{money.format(Number(p.value ?? 0))}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative h-44 w-44 shrink-0"
        role="img"
        aria-label={`${totalLabel}: ${money.format(total)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={Tip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-muted">{totalLabel}</span>
          <span className="text-sm font-bold tracking-tight">{money.format(total)}</span>
        </div>
      </div>

      <ul className="w-full space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="min-w-0 flex-1 truncate">{d.name}</span>
            <span className="text-xs text-muted">{percent.format(d.value / total)}</span>
            <span className="w-24 text-right font-medium">{money.format(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
