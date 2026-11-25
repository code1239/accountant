import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { cardCls } from "@/components/ui";
import { getProperty } from "@/db/queries/properties";
import { requireUser } from "@/lib/session";
import { PropertyForm } from "../../PropertyForm";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const p = await getProperty(user.id, id);
  if (!p) notFound();
  const t = await getTranslations("properties");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("editTitle")}</h1>
      <div className={cardCls}>
        <PropertyForm
          initial={{
            id: p.id,
            name: p.name,
            address: p.address ?? "",
            tenantName: p.tenantName ?? "",
            tenantPhone: p.tenantPhone ?? "",
            notes: p.notes ?? "",
          }}
        />
      </div>
    </div>
  );
}
