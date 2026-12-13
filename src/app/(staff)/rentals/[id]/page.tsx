import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PaymentForm, ReturnForm } from "@/components/forms/return-payment-forms";
import { BalanceBadge, itemName, methodLabel, StatusBadge } from "@/components/status-badge";
import { Banner, ButtonLink, EmptyState, PageHeader, Panel, Stat, TableWrap, Td, Th, buttonClass } from "@/components/ui";
import { AppError } from "@/domain/errors";
import { formatDateTime, toDateTimeLocalValue } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { rentalService } from "@/services/rental.service";

export const dynamic = "force-dynamic";

function defaultReturnAt(startAt: Date): string {
  const now = new Date();
  const afterStart = new Date(startAt.getTime() + 60_000);
  return toDateTimeLocalValue(afterStart.getTime() > now.getTime() ? afterStart : now);
}

export default async function RentalDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  let rental;
  try {
    rental = await rentalService.getDetails(id);
  } catch (error) {
    if (error instanceof AppError && error.code === "RENTAL_NOT_FOUND") notFound();
    throw error;
  }

  const created = firstParam(query.created) === "1";
  const returned = firstParam(query.returned) === "1";

  return (
    <>
      {created ? (
        <Flash
          message={`${dict.rentals.createdBanner} ${rental.id} · ${dict.rentals.dueShown}: ${formatDateTime(rental.dueAt, locale)}`}
        />
      ) : null}
      {returned ? <Flash message={dict.rentals.returnedBanner} /> : null}
      <PageHeader
        title={rental.id}
        description={`${itemName(rental.equipment, locale)} · ${rental.customer.name}`}
        actions={
          <>
            <StatusBadge status={rental.status} overdue={rental.overdue} dict={dict} />
            <ButtonLink href={`/rentals/new?equipment=${rental.equipmentId}`} variant="secondary">
              {dict.nav.newRental}
            </ButtonLink>
            <Link href="/rentals" className={buttonClass("ghost")}>
              {dict.actions.back}
            </Link>
          </>
        }
      />
      {rental.overdue ? <Banner tone="info">{dict.rentals.overdueNote}</Banner> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={dict.rentals.agreedCharge} value={formatSar(rental.agreedCharge, locale)} />
        <Stat label={dict.payments.paidAmount} value={formatSar(rental.paid, locale)} />
        <Stat
          label={dict.rentals.balanceRemaining}
          value={formatSar(rental.outstanding, locale)}
          hint={rental.outstanding <= 0 ? dict.rentals.paidInFull : undefined}
        />
      </div>

      <Panel className="mt-4 p-4">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">{dict.common.equipment}</dt>
            <dd className="mt-1 font-medium text-slate-900">
              <Link href={`/equipment/${rental.equipmentId}`} className="text-blue-800">
                {rental.equipmentId}
              </Link>{" "}
              · {itemName(rental.equipment, locale)}
            </dd>
            <dd className="mt-1">
              <StatusBadge status={rental.equipment.status} dict={dict} />
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{dict.common.customer}</dt>
            <dd className="mt-1 font-medium text-slate-900">
              <Link href={`/customers/${rental.customerId}`} className="text-blue-800">
                {rental.customer.name}
              </Link>
            </dd>
            <dd className="text-slate-600">{rental.customer.phone}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{dict.rentals.start}</dt>
            <dd className="mt-1 text-slate-900">{formatDateTime(rental.startAt, locale)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{dict.rentals.due}</dt>
            <dd className="mt-1 text-slate-900">{formatDateTime(rental.dueAt, locale)}</dd>
          </div>
          {rental.returnedAt ? (
            <div>
              <dt className="text-slate-500">{dict.rentals.actualReturn}</dt>
              <dd className="mt-1 text-slate-900">{formatDateTime(rental.returnedAt, locale)}</dd>
            </div>
          ) : null}
          {rental.returnCondition ? (
            <div>
              <dt className="text-slate-500">{dict.rentals.condition}</dt>
              <dd className="mt-1">
                <StatusBadge status={rental.returnCondition} dict={dict} />
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-slate-500">{dict.common.balance}</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-medium">{formatSar(rental.outstanding, locale)}</span>
              <BalanceBadge outstanding={rental.outstanding} agreed={rental.agreedCharge} dict={dict} />
            </dd>
          </div>
          {rental.notes ? (
            <div className="sm:col-span-2">
              <dt className="text-slate-500">{dict.common.notes}</dt>
              <dd className="mt-1 text-slate-900">{rental.notes}</dd>
            </div>
          ) : null}
        </dl>
      </Panel>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.rentals.paymentsTitle}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.payments.paymentId}</Th>
              <Th>{dict.payments.paidAt}</Th>
              <Th>{dict.common.method}</Th>
              <Th>{dict.payments.paidAmount}</Th>
              <Th>{dict.payments.remaining}</Th>
            </tr>
          </thead>
          <tbody>
            {rental.payments.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={dict.payments.empty} />
                </td>
              </tr>
            ) : (
              rental.payments.map((payment) => (
                <tr key={payment.id}>
                  <Td className="font-medium">
                    <Link href={`/payments/${payment.id}`} className="text-blue-800">
                      {payment.id}
                    </Link>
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
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {rental.status === "ACTIVE" ? (
          <ReturnForm dict={dict} rentalId={rental.id} defaultReturnAt={defaultReturnAt(rental.startAt)} />
        ) : null}
        {rental.outstanding > 0 ? (
          <PaymentForm dict={dict} locale={locale} rentalId={rental.id} outstanding={rental.outstanding} />
        ) : (
          <Panel className="p-4">
            <h2 className="text-sm font-semibold text-slate-900">{dict.rentals.paymentsTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">{dict.rentals.paidInFull}</p>
          </Panel>
        )}
      </div>
    </>
  );
}
