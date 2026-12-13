import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PrintButton } from "@/components/print-button";
import { itemName, methodLabel } from "@/components/status-badge";
import { buttonClass } from "@/components/ui";
import { AppError } from "@/domain/errors";
import { formatDateTime } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { paymentService } from "@/services/payment.service";

export const dynamic = "force-dynamic";

export default async function ReceiptPage({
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
  let payment;
  try {
    payment = await paymentService.getReceipt(id);
  } catch (error) {
    if (error instanceof AppError && error.code === "PAYMENT_NOT_FOUND") notFound();
    throw error;
  }

  const rows: { label: string; value: string }[] = [
    { label: dict.payments.paymentId, value: payment.id },
    { label: dict.payments.paidAt, value: formatDateTime(payment.paidAt, locale) },
    { label: dict.payments.rentalId, value: payment.rentalId },
    { label: dict.common.customer, value: payment.rental.customer.name },
    { label: dict.common.phone, value: payment.rental.customer.phone },
    {
      label: dict.common.equipment,
      value: `${payment.rental.equipmentId} · ${itemName(payment.rental.equipment, locale)}`,
    },
    { label: dict.common.method, value: methodLabel(payment.method, dict) },
    { label: dict.payments.paidAmount, value: formatSar(payment.amount, locale) },
    { label: dict.payments.recordedBy, value: payment.recordedBy.name },
  ];
  if (payment.reference) {
    rows.push({ label: dict.common.reference, value: payment.reference });
  }

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/rentals/${payment.rentalId}`} className={buttonClass("secondary")}>
          {dict.actions.back}
        </Link>
        <PrintButton label={dict.actions.print} />
      </div>
      {firstParam(query.recorded) === "1" ? <Flash message={dict.payments.recordedBanner} /> : null}
      <article className="mx-auto max-w-xl border border-slate-200 bg-white p-6 sm:p-8 print:max-w-none print:border-0 print:p-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{dict.university}</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{dict.payments.receiptTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{dict.appName}</p>
        <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-200">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
              <dt className="text-slate-500">{row.label}</dt>
              <dd className="text-end font-medium text-slate-900">{row.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 border border-slate-200 bg-slate-50 px-4 py-4 print:bg-white">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{dict.payments.remaining}</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{formatSar(payment.balanceAfter, locale)}</p>
          <p className="mt-1 text-xs text-slate-500">{dict.payments.subtitle}</p>
        </div>
      </article>
    </>
  );
}
