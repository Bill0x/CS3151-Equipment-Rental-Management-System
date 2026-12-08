import Link from "next/link";
import { Flash } from "@/components/flash";
import { RequestForm } from "@/components/forms/request-form";
import { LanguageSwitch } from "@/components/language-switch";
import { StatusBadge, typeLabel } from "@/components/status-badge";
import { buttonClass, EmptyState, fieldClass, PageHeader, TableWrap, Td, Th } from "@/components/ui";
import { addHours, toDateTimeLocalValue } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { equipmentService } from "@/services/equipment.service";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [equipment, all] = await Promise.all([
    equipmentService.search({ query }),
    equipmentService.search({}),
  ]);
  const start = addHours(new Date(), 24);
  const end = addHours(start, 24);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{dict.university}</p>
            <p className="text-lg font-semibold text-slate-900">{dict.appName}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitch locale={locale} />
            <Link href="/login" className={buttonClass("primary")}>
              {dict.catalog.login}
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {firstParam(params.requested) === "1" ? <Flash message={dict.flash.requestSubmitted} /> : null}
        <PageHeader title={dict.catalog.title} description={dict.catalog.subtitle} />
        <form action="/" method="get" className="mb-4 flex flex-col gap-2 sm:flex-row">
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
            <Link href="/" className={buttonClass("ghost")}>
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
            </tr>
          </thead>
          <tbody>
            {equipment.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={query ? dict.catalog.empty : dict.equipment.empty} />
                </td>
              </tr>
            ) : (
              equipment.map((item) => (
                <tr key={item.id}>
                  <Td className="font-medium">{item.id}</Td>
                  <Td>{locale === "ar" && item.nameAr ? item.nameAr : item.name}</Td>
                  <Td>{typeLabel(item.type, dict)}</Td>
                  <Td>
                    <StatusBadge status={item.status} dict={dict} />
                  </Td>
                  <Td>{formatSar(item.dailyRate, locale)}</Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
        {all.length > 0 ? (
          <div className="mt-8">
            <RequestForm
              dict={dict}
              locale={locale}
              equipment={all.map((item) => ({
                id: item.id,
                name: item.name,
                nameAr: item.nameAr,
                type: item.type,
              }))}
              defaults={{ start: toDateTimeLocalValue(start), end: toDateTimeLocalValue(end) }}
            />
          </div>
        ) : null}
        <p className="mt-8 text-xs text-slate-500">{dict.demoNotice}</p>
      </main>
    </div>
  );
}
