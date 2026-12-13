import Link from "next/link";
import { EquipmentForm } from "@/components/forms/equipment-form";
import { PageHeader, buttonClass } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

export default async function NewEquipmentPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <>
      <PageHeader
        title={dict.equipment.createTitle}
        description={dict.equipment.subtitle}
        actions={
          <Link href="/equipment" className={buttonClass("secondary")}>
            {dict.actions.back}
          </Link>
        }
      />
      <EquipmentForm dict={dict} mode="create" />
    </>
  );
}
