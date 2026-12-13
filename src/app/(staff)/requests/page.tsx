import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { itemName, StatusBadge } from "@/components/status-badge";
import { EmptyState, FormError, PageHeader, TableWrap, Td, Th, fieldClass } from "@/components/ui";
import { updateRequestStatusAction } from "@/actions/request.actions";
import { REQUEST_STATUSES } from "@/domain/constants";
import { ERROR_CODES, type ErrorCode } from "@/domain/errors";
import { formatDateTime } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { requestService } from "@/services/request.service";

export const dynamic = "force-dynamic";

function errorText(code: string, dict: Dictionary): string | undefined {
  if ((ERROR_CODES as readonly string[]).includes(code)) return dict.errors[code as ErrorCode];
  return undefined;
}

function requestStatusLabel(status: string, dict: Dictionary) {
  if (status === "NEW") return dict.status.new;
  if (status === "CONTACTED") return dict.status.contacted;
  if (status === "CLOSED") return dict.status.closed;
  return status;
}

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const requests = await requestService.list();
  const error = errorText(firstParam(params.error), dict);

  return (
    <>
      {firstParam(params.updated) === "1" ? <Flash message={dict.flash.requestUpdated} /> : null}
      {error ? (
        <div className="mb-4">
          <FormError message={error} />
        </div>
      ) : null}
      <PageHeader title={dict.requests.title} description={dict.requests.subtitle} />
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.common.id}</Th>
            <Th>{dict.common.equipment}</Th>
            <Th>{dict.common.customer}</Th>
            <Th>{dict.requests.desiredStart}</Th>
            <Th>{dict.requests.message}</Th>
            <Th>{dict.requests.status}</Th>
          </tr>
        </thead>
        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState title={dict.requests.empty} />
              </td>
            </tr>
          ) : (
            requests.map((request) => (
              <tr key={request.id}>
                <Td className="font-medium">{request.id}</Td>
                <Td>
                  <span className="block font-medium">{request.equipmentId}</span>
                  <span className="text-slate-500">{itemName(request.equipment, locale)}</span>
                </Td>
                <Td>
                  <span className="block">{request.customerName}</span>
                  <span className="text-slate-500">{request.customerPhone}</span>
                </Td>
                <Td className="whitespace-nowrap">
                  <span className="block">{formatDateTime(request.desiredStart, locale)}</span>
                  <span className="text-xs text-slate-500">{formatDateTime(request.desiredEnd, locale)}</span>
                </Td>
                <Td className="max-w-xs">{request.message || "—"}</Td>
                <Td>
                  <div className="mb-2">
                    <StatusBadge status={request.status} dict={dict} />
                  </div>
                  <form action={updateRequestStatusAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input type="hidden" name="id" value={request.id} />
                    <select
                      name="status"
                      defaultValue={request.status}
                      className={`${fieldClass} sm:w-40`}
                      aria-label={dict.requests.status}
                    >
                      {REQUEST_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {requestStatusLabel(status, dict)}
                        </option>
                      ))}
                    </select>
                    <SubmitButton label={dict.actions.update} pendingLabel={dict.actions.saving} variant="secondary" />
                  </form>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </TableWrap>
      <p className="mt-4 text-xs text-slate-500">{dict.common.timezoneNote}</p>
    </>
  );
}
