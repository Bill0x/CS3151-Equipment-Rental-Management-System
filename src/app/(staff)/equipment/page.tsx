import Link from "next/link";
import { Flash } from "@/components/flash";
import { itemName, StatusBadge, typeLabel } from "@/components/status-badge";
import { ButtonLink, EmptyState, fieldClass, PageHeader, TableWrap, Td, Th, buttonClass } from "@/components/ui";
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from "@/domain/constants";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { equipmentService } from "@/services/equipment.service";

export const dynamic = "force-dynamic";

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const status = EQUIPMENT_STATUSES.find((value) => value === firstParam(params.status)) ?? "";
  const type = EQUIPMENT_TYPES.find((value) => value === firstParam(params.type)) ?? "";
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const equipment = await equipmentService.search({
    query: query || undefined,
    status: status || undefined,
    type: type || undefined,
  });
  const filtered = Boolean(query || status || type);
  const types: Record<string, string> = dict.types;

  return (
    <>
      {firstParam(params.saved) === "1" ? <Flash message={dict.equipment.saved} /> : null}
      <PageHeader
        title={dict.equipment.title}
        description={dict.equipment.subtitle}
        actions={<ButtonLink href="/equipment/new">{dict.equipment.createTitle}</ButtonLink>}
      />
      <form action="/equipment" method="get" className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <input
          name="q"
          defaultValue={query}
          placeholder={dict.rentals.searchAvailable}
          className={`${fieldClass} sm:max-w-xs`}
          aria-label={dict.actions.search}
        />
        <select name="status" defaultValue={status} className={`${fieldClass} sm:w-48`} aria-label={dict.common.status}>
          <option value="">{dict.common.all}</option>
          {EQUIPMENT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {value === "AVAILABLE" ? dict.status.available : value === "RENTED" ? dict.status.rented : dict.status.maintenance}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={type} className={`${fieldClass} sm:w-52`} aria-label={dict.common.type}>
          <option value="">{dict.common.all}</option>
          {EQUIPMENT_TYPES.map((value) => (
            <option key={value} value={value}>
              {types[value]}
            </option>
          ))}
        </select>
        <button type="submit" className={buttonClass("secondary")}>
          {dict.actions.search}
        </button>
        {filtered ? (
          <Link href="/equipment" className={buttonClass("ghost")}>
            {dict.actions.reset}
          </Link>
        ) : null}
      </form>
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.common.id}</Th>
            <Th>{dict.common.name}</Th>
            <Th>{dict.common.type}</Th>
            <Th>{dict.common.status}</Th>
            <Th>{dict.common.dailyRate}</Th>
            <Th>{dict.common.actions}</Th>
          </tr>
        </thead>
        <tbody>
          {equipment.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState title={filtered ? dict.equipment.noMatch : dict.equipment.empty} />
              </td>
            </tr>
          ) : (
            equipment.map((item) => (
              <tr key={item.id}>
                <Td className="font-medium">{item.id}</Td>
                <Td>{itemName(item, locale)}</Td>
                <Td>{typeLabel(item.type, dict)}</Td>
                <Td>
                  <StatusBadge status={item.status} dict={dict} />
                </Td>
                <Td className="whitespace-nowrap">{formatSar(item.dailyRate, locale)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/equipment/${item.id}`} className="font-medium text-blue-800">
                      {dict.actions.edit}
                    </Link>
                    {item.status === "AVAILABLE" ? (
                      <Link href={`/rentals/new?equipment=${item.id}`} className="font-medium text-blue-800">
                        {dict.actions.rent}
                      </Link>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </TableWrap>
    </>
  );
}
