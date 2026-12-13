import Link from "next/link";
import { itemName, StatusBadge, typeLabel } from "@/components/status-badge";
import { ButtonLink, EmptyState, fieldClass, PageHeader, Stat, TableWrap, Td, Th, buttonClass } from "@/components/ui";
import { formatDateTime } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { dashboardService } from "@/services/dashboard.service";
import { equipmentService } from "@/services/equipment.service";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const now = Date.now();
  const [summary, available] = await Promise.all([
    dashboardService.getSummary(),
    equipmentService.searchAvailable(query || undefined),
  ]);

  return (
    <>
      <PageHeader
        title={dict.dashboard.title}
        description={dict.dashboard.subtitle}
        actions={<ButtonLink href="/rentals/new">{dict.nav.newRental}</ButtonLink>}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label={dict.dashboard.totalEquipment}
          value={String(summary.equipmentTotal)}
          hint={`${dict.status.available}: ${summary.available}`}
        />
        <Stat
          label={dict.dashboard.activeRentals}
          value={String(summary.activeRentals)}
          hint={`${dict.status.overdue}: ${summary.overdueCount}`}
        />
        <Stat label={dict.dashboard.collected} value={formatSar(summary.collected, locale)} />
        <Stat
          label={dict.dashboard.outstanding}
          value={formatSar(summary.outstanding, locale)}
          hint={`${dict.dashboard.underMaintenance}: ${summary.maintenance}`}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.dashboard.availableEquipment}</h2>
        <form action="/dashboard" method="get" className="mb-4 flex flex-col gap-2 sm:flex-row">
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
            <Link href="/dashboard" className={buttonClass("ghost")}>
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
              <Th>{dict.common.dailyRate}</Th>
              <Th>{dict.common.actions}</Th>
            </tr>
          </thead>
          <tbody>
            {available.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={query ? dict.equipment.noMatch : dict.equipment.empty} />
                </td>
              </tr>
            ) : (
              available.map((item) => (
                <tr key={item.id}>
                  <Td className="font-medium">{item.id}</Td>
                  <Td>{itemName(item, locale)}</Td>
                  <Td>{typeLabel(item.type, dict)}</Td>
                  <Td className="whitespace-nowrap">{formatSar(item.dailyRate, locale)}</Td>
                  <Td>
                    <Link href={`/rentals/new?equipment=${item.id}`} className="font-medium text-blue-800">
                      {dict.actions.rent}
                    </Link>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">{dict.dashboard.overdueTitle}</h2>
          <Link href="/overdue" className="text-sm font-medium text-blue-800">
            {dict.dashboard.viewAllOverdue}
          </Link>
        </div>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.overdue.rentalId}</Th>
              <Th>{dict.overdue.equipmentName}</Th>
              <Th>{dict.overdue.customerName}</Th>
              <Th>{dict.overdue.dueAt}</Th>
              <Th>{dict.common.actions}</Th>
            </tr>
          </thead>
          <tbody>
            {summary.overdue.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={dict.overdue.empty} />
                </td>
              </tr>
            ) : (
              summary.overdue.map((rental) => (
                <tr key={rental.id}>
                  <Td className="font-medium">{rental.id}</Td>
                  <Td>
                    {rental.equipmentId} · {itemName(rental.equipment, locale)}
                  </Td>
                  <Td>{rental.customer.name}</Td>
                  <Td className="whitespace-nowrap">{formatDateTime(rental.dueAt, locale)}</Td>
                  <Td>
                    <Link href={`/rentals/${rental.id}`} className="font-medium text-blue-800">
                      {dict.actions.view}
                    </Link>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.dashboard.recentRentals}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.rentals.rentalId}</Th>
              <Th>{dict.common.equipment}</Th>
              <Th>{dict.common.customer}</Th>
              <Th>{dict.common.status}</Th>
              <Th>{dict.rentals.due}</Th>
            </tr>
          </thead>
          <tbody>
            {summary.recentRentals.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={dict.rentals.empty} />
                </td>
              </tr>
            ) : (
              summary.recentRentals.map((rental) => (
                <tr key={rental.id}>
                  <Td className="font-medium">
                    <Link href={`/rentals/${rental.id}`} className="text-blue-800">
                      {rental.id}
                    </Link>
                  </Td>
                  <Td>{itemName(rental.equipment, locale)}</Td>
                  <Td>{rental.customer.name}</Td>
                  <Td>
                    <StatusBadge
                      status={rental.status}
                      overdue={rental.status === "ACTIVE" && rental.dueAt.getTime() < now}
                      dict={dict}
                    />
                  </Td>
                  <Td className="whitespace-nowrap">{formatDateTime(rental.dueAt, locale)}</Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>
      <p className="mt-6 text-xs text-slate-500">{dict.common.timezoneNote}</p>
    </>
  );
}
