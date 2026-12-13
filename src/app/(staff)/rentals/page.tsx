import Link from "next/link";
import { BalanceBadge, itemName, StatusBadge } from "@/components/status-badge";
import { ButtonLink, EmptyState, fieldClass, PageHeader, TableWrap, Td, Th, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { rentalService } from "@/services/rental.service";

export const dynamic = "force-dynamic";

const SCOPES = ["all", "active", "returned", "overdue"] as const;

function scopeOf(value: string): "all" | "active" | "returned" | "overdue" {
  if (value === "active" || value === "returned" || value === "overdue") return value;
  return "all";
}

export default async function RentalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const scope = scopeOf(firstParam(params.scope));
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const rentals = await rentalService.search(query || undefined, scope);
  const labels: Record<(typeof SCOPES)[number], string> = {
    all: dict.rentals.filterAll,
    active: dict.rentals.filterActive,
    returned: dict.rentals.filterReturned,
    overdue: dict.rentals.filterOverdue,
  };

  return (
    <>
      <PageHeader
        title={dict.rentals.title}
        description={dict.rentals.subtitle}
        actions={<ButtonLink href="/rentals/new">{dict.nav.newRental}</ButtonLink>}
      />
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((value) => {
            const href = query
              ? `/rentals?scope=${value}&q=${encodeURIComponent(query)}`
              : `/rentals?scope=${value}`;
            return (
              <Link
                key={value}
                href={value === "all" && !query ? "/rentals" : href}
                className={cn(buttonClass(scope === value ? "primary" : "secondary"), "px-3 py-1.5")}
              >
                {labels[value]}
              </Link>
            );
          })}
        </div>
        <form action="/rentals" method="get" className="flex flex-col gap-2 sm:flex-row">
          {scope !== "all" ? <input type="hidden" name="scope" value={scope} /> : null}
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
            <Link href={scope === "all" ? "/rentals" : `/rentals?scope=${scope}`} className={buttonClass("ghost")}>
              {dict.actions.reset}
            </Link>
          ) : null}
        </form>
      </div>
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.rentals.rentalId}</Th>
            <Th>{dict.common.equipment}</Th>
            <Th>{dict.common.customer}</Th>
            <Th>{dict.rentals.due}</Th>
            <Th>{dict.common.status}</Th>
            <Th>{dict.common.balance}</Th>
            <Th>{dict.common.actions}</Th>
          </tr>
        </thead>
        <tbody>
          {rentals.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <EmptyState title={query || scope !== "all" ? dict.rentals.noMatch : dict.rentals.empty} />
              </td>
            </tr>
          ) : (
            rentals.map((rental) => (
              <tr key={rental.id}>
                <Td className="font-medium">{rental.id}</Td>
                <Td>
                  <span className="block font-medium">{rental.equipmentId}</span>
                  <span className="text-slate-500">{itemName(rental.equipment, locale)}</span>
                </Td>
                <Td>
                  <span className="block">{rental.customer.name}</span>
                  <span className="text-slate-500">{rental.customer.phone}</span>
                </Td>
                <Td className="whitespace-nowrap">{formatDateTime(rental.dueAt, locale)}</Td>
                <Td>
                  <StatusBadge status={rental.status} overdue={rental.overdue} dict={dict} />
                </Td>
                <Td className="whitespace-nowrap">
                  <span className="block">{formatSar(rental.outstanding, locale)}</span>
                  <BalanceBadge outstanding={rental.outstanding} agreed={rental.agreedCharge} dict={dict} />
                </Td>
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
      <p className="mt-4 text-xs text-slate-500">{dict.common.timezoneNote}</p>
    </>
  );
}
