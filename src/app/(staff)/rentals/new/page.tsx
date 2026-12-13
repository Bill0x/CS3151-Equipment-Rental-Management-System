import Link from "next/link";
import { RentalForm } from "@/components/forms/rental-form";
import { fieldClass, PageHeader, buttonClass } from "@/components/ui";
import { addHours, toDateTimeLocalValue } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { customerService } from "@/services/customer.service";
import { equipmentService } from "@/services/equipment.service";

export const dynamic = "force-dynamic";

export default async function NewRentalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const selected = firstParam(params.equipment).trim().toUpperCase();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [equipment, customers] = await Promise.all([
    equipmentService.searchAvailable(query || undefined),
    customerService.search(),
  ]);
  const start = new Date();
  const due = addHours(start, 24);

  return (
    <>
      <PageHeader
        title={dict.rentals.newTitle}
        description={dict.rentals.newSubtitle}
        actions={
          <Link href="/rentals" className={buttonClass("secondary")}>
            {dict.actions.back}
          </Link>
        }
      />
      <form action="/rentals/new" method="get" className="mb-4 flex flex-col gap-2 sm:flex-row">
        {selected ? <input type="hidden" name="equipment" value={selected} /> : null}
        <input
          name="q"
          defaultValue={query}
          placeholder={dict.rentals.searchAvailable}
          className={fieldClass}
          aria-label={dict.actions.search}
        />
        <button type="submit" className={buttonClass("secondary")}>
          {dict.actions.search}
        </button>
        {query ? (
          <Link href={selected ? `/rentals/new?equipment=${selected}` : "/rentals/new"} className={buttonClass("ghost")}>
            {dict.actions.reset}
          </Link>
        ) : null}
      </form>
      <p className="mb-4 text-xs text-slate-500">{dict.common.timezoneNote}</p>
      <RentalForm
        dict={dict}
        locale={locale}
        equipment={equipment.map((item) => ({
          id: item.id,
          name: item.name,
          nameAr: item.nameAr,
          type: item.type,
          dailyRate: item.dailyRate,
        }))}
        customers={customers.map((customer) => ({
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
        }))}
        selectedEquipmentId={selected || undefined}
        defaults={{ startAt: toDateTimeLocalValue(start), dueAt: toDateTimeLocalValue(due) }}
      />
    </>
  );
}
