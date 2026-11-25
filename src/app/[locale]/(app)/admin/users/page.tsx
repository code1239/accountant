import { asc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { btnGhostCls, cardCls } from "@/components/ui";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { toggleActiveAction } from "./actions";
import { CreateUserForm, ResetPasswordForm } from "./UserForms";

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const t = await getTranslations("admin");
  const rows = await db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
    })
    .from(users)
    .orderBy(asc(users.createdAt));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("usersTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t("usersSubtitle")}</p>
      </div>

      <section className={cardCls}>
        <h2 className="mb-4 font-medium">{t("createTitle")}</h2>
        <CreateUserForm />
      </section>

      <section className={`${cardCls} overflow-x-auto`}>
        <h2 className="mb-4 font-medium">{t("listTitle")}</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="pb-2 pr-4">{t("colUser")}</th>
              <th className="pb-2 pr-4">{t("colRole")}</th>
              <th className="pb-2 pr-4">{t("colStatus")}</th>
              <th className="pb-2">{t("colActions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4">
                  <div className="font-medium">
                    {u.username}
                    {u.id === me.id && <span className="ml-2 text-xs text-muted">({t("you")})</span>}
                  </div>
                  {u.email && <div className="text-xs text-muted">{u.email}</div>}
                </td>
                <td className="py-3 pr-4">{u.role === "admin" ? t("roleAdmin") : t("roleUser")}</td>
                <td className={`py-3 pr-4 ${u.isActive ? "text-success" : "text-danger"}`}>
                  {u.isActive ? t("active") : t("inactive")}
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <ResetPasswordForm userId={u.id} />
                    {u.id !== me.id && (
                      <form action={toggleActiveAction}>
                        <input type="hidden" name="id" value={u.id} />
                        <button type="submit" className={btnGhostCls}>
                          {u.isActive ? t("deactivate") : t("activate")}
                        </button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
