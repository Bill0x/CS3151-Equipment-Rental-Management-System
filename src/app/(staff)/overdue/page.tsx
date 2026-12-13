import Link from "next/link";
import { itemName } from "@/components/status-badge";
import { EmptyState, PageHeader, TableWrap, Td, Th } from "@/components/ui";
import { formatDateTime } from "@/lib/datetime";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { rentalService } from "@/services/rental.service";

export const dynamic = "force-dynamic";

export default async function OverduePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const rentals = await rentalService.listOverdue();

  return (
    <>
      <PageHeader title={dict.overdue.title} description={dict.overdue.subtitle} />
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.overdue.rentalId}</Th>
            <Th>{dict.overdue.equipmentId}</Th>
            <Th>{dict.overdue.equipmentName}</Th>
            <Th>{dict.overdue.customerName}</Th>
            <Th>{dict.overdue.customerPhone}</Th>
            <Th>{dict.overdue.dueAt}</Th>
            <Th>{dict.common.balance}</Th>
          </tr>
        </thead>
        <tbody>
          {rentals.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <EmptyState title={dict.overdue.empty} />
              </td>
            </tr>
          ) : (
            rentals.map((rental) => (
              <tr key={rental.id}>
                <Td className="font-medium">
                  <Link href={`/rentals/${rental.id}`} className="text-blue-800">
                    {rental.id}
                  </Link>
                </Td>
                <Td>{rental.equipmentId}</Td>
                <Td>{itemName(rental.equipment, locale)}</Td>
                <Td>{rental.customer.name}</Td>
                <Td className="whitespace-nowrap">{rental.customer.phone}</Td>
                <Td className="whitespace-nowrap">{formatDateTime(rental.dueAt, locale)}</Td>
                <Td className="whitespace-nowrap">{formatSar(rental.outstanding, locale)}</Td>
              </tr>
            ))
          )}
        </tbody>
      </TableWrap>
      <p className="mt-4 text-xs text-slate-500">{dict.common.timezoneNote}</p>
    </>
  );
}
