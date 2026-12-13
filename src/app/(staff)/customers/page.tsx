import Link from "next/link";
import { Flash } from "@/components/flash";
import { ButtonLink, EmptyState, fieldClass, PageHeader, TableWrap, Td, Th, buttonClass } from "@/components/ui";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { customerService } from "@/services/customer.service";

export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const customers = await customerService.search(query || undefined);

  return (
    <>
      {firstParam(params.saved) === "1" ? <Flash message={dict.customers.saved} /> : null}
      <PageHeader
        title={dict.customers.title}
        description={dict.customers.subtitle}
        actions={<ButtonLink href="/customers/new">{dict.customers.createTitle}</ButtonLink>}
      />
      <form action="/customers" method="get" className="mb-4 flex flex-col gap-2 sm:flex-row">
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
          <Link href="/customers" className={buttonClass("ghost")}>
            {dict.actions.reset}
          </Link>
        ) : null}
      </form>
      <TableWrap>
        <thead>
          <tr>
            <Th>{dict.common.id}</Th>
            <Th>{dict.common.name}</Th>
            <Th>{dict.common.phone}</Th>
            <Th>{dict.common.company}</Th>
            <Th>{dict.common.city}</Th>
            <Th>{dict.common.actions}</Th>
          </tr>
        </thead>
        <tbody>
          {customers.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState title={query ? dict.customers.noMatch : dict.customers.empty} />
              </td>
            </tr>
          ) : (
            customers.map((customer) => (
              <tr key={customer.id}>
                <Td className="font-medium">{customer.id}</Td>
                <Td>{customer.name}</Td>
                <Td className="whitespace-nowrap">{customer.phone}</Td>
                <Td>{customer.company ?? "—"}</Td>
                <Td>{customer.city ?? "—"}</Td>
                <Td>
                  <Link href={`/customers/${customer.id}`} className="font-medium text-blue-800">
                    {dict.actions.edit}
                  </Link>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </TableWrap>
    </>
  );
}
