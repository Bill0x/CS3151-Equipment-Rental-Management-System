import Link from "next/link";
import { itemName, methodLabel } from "@/components/status-badge";
import { EmptyState, PageHeader, TableWrap, Td, Th } from "@/components/ui";
import { formatDateTime } from "@/lib/datetime";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { paymentService } from "@/services/payment.service";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const payments = await paymentService.list();

  return (
    <>
      <PageHeader title={dict.payments.title} description={dict.payments.subtitle} />
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.payments.paymentId}</Th>
            <Th>{dict.payments.rentalId}</Th>
            <Th>{dict.common.customer}</Th>
            <Th>{dict.payments.paidAt}</Th>
            <Th>{dict.common.method}</Th>
            <Th>{dict.payments.paidAmount}</Th>
            <Th>{dict.payments.remaining}</Th>
          </tr>
        </thead>
        <tbody>
          {payments.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <EmptyState title={dict.payments.empty} />
              </td>
            </tr>
          ) : (
            payments.map((payment) => (
              <tr key={payment.id}>
                <Td className="font-medium">
                  <Link href={`/payments/${payment.id}`} className="text-blue-800">
                    {payment.id}
                  </Link>
                </Td>
                <Td>
                  <Link href={`/rentals/${payment.rentalId}`} className="text-blue-800">
                    {payment.rentalId}
                  </Link>
                </Td>
                <Td>
                  <span className="block">{payment.rental.customer.name}</span>
                  <span className="text-slate-500">{itemName(payment.rental.equipment, locale)}</span>
                </Td>
                <Td className="whitespace-nowrap">{formatDateTime(payment.paidAt, locale)}</Td>
                <Td>{methodLabel(payment.method, dict)}</Td>
                <Td className="whitespace-nowrap">{formatSar(payment.amount, locale)}</Td>
                <Td className="whitespace-nowrap">{formatSar(payment.balanceAfter, locale)}</Td>
              </tr>
            ))
          )}
        </tbody>
      </TableWrap>
    </>
  );
}
