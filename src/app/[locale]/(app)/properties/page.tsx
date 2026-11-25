import { Building2, Phone, User } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnCls, btnGhostCls, cardCls, pillCls } from "@/components/ui";
import { listPropertyRules, listProperties } from "@/db/queries/properties";
import { listTransactions } from "@/db/queries/transactions";
import { Link } from "@/i18n/navigation";
import { addDays, todayIn } from "@/lib/dates";
import { formatMoney, fromCents, toCents } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { deletePropertyAction, toggleArchiveAction } from "./actions";

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const showArchived = sp.archived === "1";
  const locale = await getLocale();
  const t = await getTranslations("properties");

  const today = todayIn();
  const [props, rules, overdueRows] = await Promise.all([
    listProperties(user.id, showArchived),
    listPropertyRules(user.id),
    listTransactions(user.id, { from: "2000-01-01", to: addDays(today, -1), status: "pending", type: "income" }),
  ]);

  const rentOf = (id: string) =>
    rules
      .filter((r) => r.propertyId === id && r.type === "income" && r.frequency === "monthly")
      .reduce((s, r) => s + toCents(r.amount), 0);
  const overdueOf = (id: string) => overdueRows.filter((r) => r.propertyId === id).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={showArchived ? "/properties" : { pathname: "/properties", query: { archived: "1" } }}
            className={btnGhostCls}
          >
            {showArchived ? t("hideArchived") : t("showArchived")}
          </Link>
          <Link href="/properties/new" className={btnCls}>
            {t("new")}
          </Link>
        </div>
      </div>

      {props.length === 0 ? (
        <section className={cardCls}>
          <p className="py-6 text-center text-sm text-muted">{t("empty")}</p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {props.map((p) => {
            const rent = rentOf(p.id);
            const late = overdueOf(p.id);
            return (
              <section key={p.id} className={`${cardCls} ${p.archivedAt ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Building2 size={18} />
                    </span>
                    <div>
                      <Link href={`/properties/${p.id}`} className="font-semibold hover:text-primary">
                        {p.name}
                      </Link>
                      {p.address && <p className="mt-0.5 text-xs text-muted">{p.address}</p>}
                    </div>
                  </div>
                  {p.archivedAt ? (
                    <span className={`${pillCls} bg-muted/15 text-muted`}>{t("archived")}</span>
                  ) : late > 0 ? (
                    <span className={`${pillCls} bg-danger/10 text-danger`}>{t("overdue", { count: late })}</span>
                  ) : null}
                </div>

                {(p.tenantName || p.tenantPhone) && (
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                    {p.tenantName && (
                      <span className="inline-flex items-center gap-1.5">
                        <User size={14} />
                        {p.tenantName}
                      </span>
                    )}
                    {p.tenantPhone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={14} />
                        {p.tenantPhone}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  <p className="text-xs text-muted">{t("monthlyRent")}</p>
                  <p className="text-xl font-bold tracking-tight">
                    {rent > 0 ? formatMoney(fromCents(rent), locale, user.currency) : <span className="text-sm font-medium text-muted">{t("noRent")}</span>}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={`/properties/${p.id}`} className={btnGhostCls}>
                    {t("detail.records")}
                  </Link>
                  <Link href={`/properties/${p.id}/edit`} className={btnGhostCls}>
                    {t("edit")}
                  </Link>
                  <form action={toggleArchiveAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <button type="submit" className={btnGhostCls}>
                      {p.archivedAt ? t("unarchive") : t("archive")}
                    </button>
                  </form>
                  <form action={deletePropertyAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmButton message={t("confirmDelete")} className={btnGhostCls}>
                      {t("delete")}
                    </ConfirmButton>
                  </form>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
