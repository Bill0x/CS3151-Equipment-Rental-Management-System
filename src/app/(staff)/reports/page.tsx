import { methodLabel, typeLabel } from "@/components/status-badge";
import { Banner, EmptyState, PageHeader, Stat, TableWrap, Td, Th } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { formatSar } from "@/lib/money";
import { reportService } from "@/services/report.service";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const report = await reportService.getReport();

  return (
    <>
      <PageHeader title={dict.reports.title} description={dict.reports.subtitle} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={dict.reports.collected} value={formatSar(report.collected, locale)} />
        <Stat label={dict.reports.outstanding} value={formatSar(report.outstanding, locale)} />
        <Stat label={dict.reports.agreed} value={formatSar(report.agreed, locale)} />
        <Stat
          label={dict.reports.utilization}
          value={String(report.byStatus.RENTED)}
          hint={`${report.utilization}% · ${dict.dashboard.totalEquipment}: ${report.equipmentTotal}`}
        />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={dict.reports.active} value={String(report.active)} />
        <Stat label={dict.reports.returnedCount} value={String(report.returned)} />
        <Stat label={dict.reports.overdue} value={String(report.overdue)} />
        <Stat label={dict.dashboard.underMaintenance} value={String(report.byStatus.MAINTENANCE)} />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.reports.byMethod}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.common.method}</Th>
              <Th>{dict.common.amount}</Th>
              <Th>{dict.payments.paymentId}</Th>
            </tr>
          </thead>
          <tbody>
            {report.byMethod.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <EmptyState title={dict.payments.empty} />
                </td>
              </tr>
            ) : (
              report.byMethod.map((row) => (
                <tr key={row.method}>
                  <Td>{methodLabel(row.method, dict)}</Td>
                  <Td>{formatSar(row.amount, locale)}</Td>
                  <Td>{row.count}</Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.reports.byType}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.common.type}</Th>
              <Th>{dict.dashboard.totalEquipment}</Th>
              <Th>{dict.status.rented}</Th>
            </tr>
          </thead>
          <tbody>
            {report.byType.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <EmptyState title={dict.equipment.empty} />
                </td>
              </tr>
            ) : (
              report.byType.map((row) => (
                <tr key={row.type}>
                  <Td>{typeLabel(row.type, dict)}</Td>
                  <Td>{row.total}</Td>
                  <Td>{row.rented}</Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>
      <div className="mt-6">
        <Banner tone="info">{dict.reports.noLateFees}</Banner>
      </div>
    </>
  );
}
