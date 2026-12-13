import { Flash } from "@/components/flash";
import { CompleteMaintenanceForm, StartMaintenanceForm } from "@/components/forms/maintenance-controls";
import { itemName, StatusBadge } from "@/components/status-badge";
import { Banner, EmptyState, PageHeader, TableWrap, Td, Th } from "@/components/ui";
import { formatDateTime } from "@/lib/datetime";
import { firstParam } from "@/lib/form";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { currentActor } from "@/services/authorization.service";
import { maintenanceService } from "@/services/maintenance.service";

export const dynamic = "force-dynamic";

function sourceLabel(source: string, dict: Dictionary) {
  if (source === "MANUAL") return dict.maintenance.sourceManual;
  if (source === "RETURN") return dict.maintenance.sourceReturn;
  if (source === "INITIAL") return dict.maintenance.sourceInitial;
  return source;
}

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const actor = await currentActor();
  const owner = actor?.role === "OWNER";
  const { logs, equipment } = await maintenanceService.list();
  const started = firstParam(params.started) === "1";
  const completed = firstParam(params.completed) === "1";

  return (
    <>
      {started ? <Flash message={dict.maintenance.startedBanner} /> : null}
      {completed ? <Flash message={dict.maintenance.completedBanner} /> : null}
      <PageHeader title={dict.maintenance.title} description={dict.maintenance.subtitle} />
      {owner ? (
        <p className="mb-4 text-sm text-slate-600">{dict.maintenance.markHelp}</p>
      ) : (
        <Banner tone="info">{dict.maintenance.ownerOnly}</Banner>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.maintenance.equipmentList}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.common.id}</Th>
              <Th>{dict.common.name}</Th>
              <Th>{dict.common.status}</Th>
              {owner ? <Th>{dict.common.actions}</Th> : null}
            </tr>
          </thead>
          <tbody>
            {equipment.length === 0 ? (
              <tr>
                <td colSpan={owner ? 4 : 3}>
                  <EmptyState title={dict.equipment.empty} />
                </td>
              </tr>
            ) : (
              equipment.map((item) => (
                <tr key={item.id}>
                  <Td className="font-medium">{item.id}</Td>
                  <Td>{itemName(item, locale)}</Td>
                  <Td>
                    <StatusBadge status={item.status} dict={dict} />
                  </Td>
                  {owner ? (
                    <Td className="min-w-64">
                      {item.status === "AVAILABLE" ? <StartMaintenanceForm dict={dict} equipmentId={item.id} /> : null}
                      {item.status === "MAINTENANCE" ? (
                        <CompleteMaintenanceForm dict={dict} equipmentId={item.id} />
                      ) : null}
                      {item.status === "RENTED" ? (
                        <p className="text-xs text-slate-500">{dict.maintenance.activeBlocked}</p>
                      ) : null}
                    </Td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{dict.maintenance.history}</h2>
        <TableWrap>
          <thead>
            <tr>
              <Th>{dict.common.equipment}</Th>
              <Th>{dict.common.reason}</Th>
              <Th>{dict.common.status}</Th>
              <Th>{dict.maintenance.openSince}</Th>
              <Th>{dict.actions.completeMaintenance}</Th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={dict.maintenance.empty} />
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <Td>
                    <span className="block font-medium">{log.equipmentId}</span>
                    <span className="text-slate-500">{itemName(log.equipment, locale)}</span>
                  </Td>
                  <Td>
                    <span className="block">{log.reason || "—"}</span>
                    <span className="text-xs text-slate-500">{sourceLabel(log.source, dict)}</span>
                  </Td>
                  <Td>
                    <StatusBadge status={log.completedAt ? "AVAILABLE" : "MAINTENANCE"} dict={dict} />
                  </Td>
                  <Td className="whitespace-nowrap">
                    {formatDateTime(log.startedAt, locale)}
                    {log.startedBy ? <span className="block text-xs text-slate-500">{log.startedBy.name}</span> : null}
                  </Td>
                  <Td className="whitespace-nowrap">
                    {log.completedAt ? formatDateTime(log.completedAt, locale) : "—"}
                    {log.completedBy ? <span className="block text-xs text-slate-500">{log.completedBy.name}</span> : null}
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
      </section>
    </>
  );
}
