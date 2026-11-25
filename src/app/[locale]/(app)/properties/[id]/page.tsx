import { Check } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { btnGhostCls, cardCls, pillCls } from "@/components/ui";
import { getProperty } from "@/db/queries/properties";
import { listTransactions } from "@/db/queries/transactions";
import { Link } from "@/i18n/navigation";
import { formatDate, todayIn } from "@/lib/dates";
import { formatMoney, fromCents, toCents } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { togglePaidAction } from "../../transactions/actions";

export default async function PropertyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const property = await getProperty(user.id, id);
  if (!property) notFound();

  const sp = await searchParams;
  const today = todayIn();
  const yearParam = typeof sp.year === "string" && /^\d{4}$/.test(sp.year) ? Number(sp.year) : Number(today.slice(0, 4));
  const locale = await getLocale();
  const t = await getTranslations("properties");
  const d = await getTranslations("properties.detail");

  const rows = await listTransactions(user.id, {
    from: `${yearParam}-01-01`,
    to: `${yearParam}-12-31`,
    type: "income",
    propertyId: property.id,
  });

  const total = (list: typeof rows) => list.reduce((s, r) => s + toCents(r.amount), 0);
  const expected = total(rows);
  const collected = total(rows.filter((r) => r.status === "paid"));
  const overdue = total(rows.filter((r) => r.status === "pending" && r.dueDate < today));
  const money = (cents: number) => formatMoney(fromCents(cents), locale, user.currency);

  const info = [
    { label: d("tenant"), value: property.tenantName },
    { label: d("phone"), value: property.tenantPhone },
    { label: d("address"), value: property.address },
    { label: d("notes"), value: property.notes },
  ].filter((i) => i.value);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/properties" className="text-xs font-medium text-primary hover:underline">
            {d("back")}
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{property.name}</h1>
        </div>
        <Link href={`/properties/${property.id}/edit`} className={btnGhostCls}>
          {t("edit")}
        </Link>
      </div>

      {info.length > 0 && (
        <section className={cardCls}>
          <dl className="grid gap-4 sm:grid-cols-2">
            {info.map((i) => (
              <div key={i.label}>
                <dt className="text-xs text-muted">{i.label}</dt>
                <dd className="mt-0.5 whitespace-pre-line text-sm font-medium">{i.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="flex items-center justify-between gap-3">
        <Link
          href={{ pathname: `/properties/${property.id}`, query: { year: String(yearParam - 1) } }}
          className={btnGhostCls}
        >
          {"<"} {yearParam - 1}
        </Link>
        <h2 className="text-lg font-semibold">
          {d("year")} {yearParam}
        </h2>
        <Link
          href={{ pathname: `/properties/${property.id}`, query: { year: String(yearParam + 1) } }}
          className={btnGhostCls}
        >
          {yearParam + 1} {">"}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className={cardCls}>
          <p className="text-sm font-medium text-muted">{d("expected")}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{money(expected)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-sm font-medium text-muted">{d("collected")}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-success">{money(collected)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-sm font-medium text-muted">{d("overdueAmount")}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-danger">{money(overdue)}</p>
        </div>
      </div>

      <section className={`${cardCls} overflow-x-auto`}>
        <h2 className="mb-3 font-semibold">{d("records")}</h2>
        {rows.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted">{d("noRecords")}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted">
              <tr>
                <th className="pb-2 pr-4">{d("date")}</th>
                <th className="pb-2 pr-4">{d("description")}</th>
                <th className="pb-2 pr-4 text-right">{d("amount")}</th>
                <th className="pb-2 pr-4">{d("status")}</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => {
                const late = r.status === "pending" && r.dueDate < today;
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap py-3 pr-4">{formatDate(r.dueDate, locale)}</td>
                    <td className="py-3 pr-4 font-medium">{r.title}</td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right font-medium text-success">
                      {formatMoney(r.amount, locale, user.currency)}
                    </td>
                    <td className="py-3 pr-4">
                      {r.status === "paid" ? (
                        <span className={`${pillCls} bg-success/10 text-success`}>{d("paid")}</span>
                      ) : late ? (
                        <span className={`${pillCls} bg-danger/10 text-danger`}>{d("late")}</span>
                      ) : (
                        <span className={`${pillCls} bg-warning/10 text-warning`}>{d("pending")}</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <form action={togglePaidAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <button
                          type="submit"
                          aria-label={r.status === "paid" ? d("markPending") : d("markPaid")}
                          title={r.status === "paid" ? d("markPending") : d("markPaid")}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                            r.status === "paid"
                              ? "border-success text-success"
                              : "border-border text-muted hover:border-success hover:text-success"
                          }`}
                        >
                          <Check size={15} />
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
