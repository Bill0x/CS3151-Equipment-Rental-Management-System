import Link from "next/link";
import { notFound } from "next/navigation";
import { EquipmentForm } from "@/components/forms/equipment-form";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader, buttonClass } from "@/components/ui";
import { AppError } from "@/domain/errors";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { halalasToSarInput } from "@/lib/money";
import { equipmentService } from "@/services/equipment.service";

export const dynamic = "force-dynamic";

export default async function EditEquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  let equipment;
  try {
    equipment = await equipmentService.get(id);
  } catch (error) {
    if (error instanceof AppError && error.code === "EQUIPMENT_NOT_FOUND") notFound();
    throw error;
  }

  return (
    <>
      <PageHeader
        title={dict.equipment.editTitle}
        description={`${equipment.id} · ${dict.equipment.subtitle}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={equipment.status} dict={dict} />
            <Link href="/equipment" className={buttonClass("secondary")}>
              {dict.actions.back}
            </Link>
          </div>
        }
      />
      <EquipmentForm
        dict={dict}
        mode="edit"
        values={{
          id: equipment.id,
          name: equipment.name,
          nameAr: equipment.nameAr ?? "",
          type: equipment.type,
          dailyRateSar: halalasToSarInput(equipment.dailyRate),
          description: equipment.description ?? "",
        }}
      />
    </>
  );
}
