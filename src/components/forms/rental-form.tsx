"use client";

import { useActionState, useMemo, useState } from "react";
import { createRentalAction } from "@/actions/rental.actions";
import { SubmitButton } from "@/components/submit-button";
import { typeLabel } from "@/components/status-badge";
import { FieldError, FormError, Label, fieldClass } from "@/components/ui";
import { rentalDays, parseRiyadhInput } from "@/lib/datetime";
import type { Dictionary, Locale } from "@/lib/i18n/dictionary";
import { formatSar, halalasToSarInput } from "@/lib/money";

type EquipmentOption = { id: string; name: string; nameAr: string | null; type: string; dailyRate: number };
type CustomerOption = { id: string; name: string; phone: string };

export function RentalForm({
  dict,
  locale,
  equipment,
  customers,
  selectedEquipmentId,
  defaults,
}: {
  dict: Dictionary;
  locale: Locale;
  equipment: EquipmentOption[];
  customers: CustomerOption[];
  selectedEquipmentId?: string;
  defaults: { startAt: string; dueAt: string };
}) {
  const [state, action] = useActionState(createRentalAction, null);
  const [equipmentId, setEquipmentId] = useState(selectedEquipmentId ?? equipment[0]?.id ?? "");
  const [startAt, setStartAt] = useState(defaults.startAt);
  const [dueAt, setDueAt] = useState(defaults.dueAt);
  const [charge, setCharge] = useState("");

  const suggestion = useMemo(() => {
    const item = equipment.find((row) => row.id === equipmentId);
    const start = parseRiyadhInput(startAt);
    const due = parseRiyadhInput(dueAt);
    if (!item || !start || !due || due <= start) return null;
    const halalas = item.dailyRate * rentalDays(start, due);
    return { halalas, label: formatSar(halalas, locale), input: halalasToSarInput(halalas) };
  }, [equipment, equipmentId, startAt, dueAt, locale]);

  return (
    <form action={action} className="space-y-4">
      <FormError message={state?.message} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">{dict.rentals.selectEquipment}</legend>
        {equipment.length === 0 ? (
          <p className="border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
            {dict.rentals.noAvailable}
          </p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-start text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2" />
                  <th className="px-3 py-2 text-start">{dict.common.id}</th>
                  <th className="px-3 py-2 text-start">{dict.common.name}</th>
                  <th className="px-3 py-2 text-start">{dict.common.type}</th>
                  <th className="px-3 py-2 text-start">{dict.common.dailyRate}</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="px-3 py-2">
                      <input
                        type="radio"
                        name="equipmentChoice"
                        value={item.id}
                        checked={equipmentId === item.id}
                        onChange={() => setEquipmentId(item.id)}
                        aria-label={item.id}
                      />
                    </td>
                    <td className="px-3 py-2 font-medium">{item.id}</td>
                    <td className="px-3 py-2">{locale === "ar" && item.nameAr ? item.nameAr : item.name}</td>
                    <td className="px-3 py-2">{typeLabel(item.type, dict)}</td>
                    <td className="px-3 py-2">{formatSar(item.dailyRate, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-3 max-w-sm">
          <Label htmlFor="equipmentId">{dict.common.id}</Label>
          <input
            id="equipmentId"
            name="equipmentId"
            required
            value={equipmentId}
            onChange={(event) => setEquipmentId(event.target.value.toUpperCase())}
            className={fieldClass}
          />
          <p className="mt-1 text-xs text-slate-500">{dict.rentals.newSubtitle}</p>
          <FieldError message={state?.fieldErrors?.equipmentId} />
        </div>
      </fieldset>

      <div className="grid gap-4 border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="customerId">{dict.rentals.selectCustomer}</Label>
          <select id="customerId" name="customerId" required className={fieldClass} defaultValue="">
            <option value="" disabled>
              {dict.rentals.selectCustomer}
            </option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name} — {customer.phone} ({customer.id})
              </option>
            ))}
          </select>
          <FieldError message={state?.fieldErrors?.customerId} />
        </div>
        <div>
          <Label htmlFor="startAt">{dict.rentals.start}</Label>
          <input
            id="startAt"
            name="startAt"
            type="datetime-local"
            required
            value={startAt}
            onChange={(event) => setStartAt(event.target.value)}
            className={fieldClass}
          />
          <FieldError message={state?.fieldErrors?.startAt} />
        </div>
        <div>
          <Label htmlFor="dueAt">{dict.rentals.due}</Label>
          <input
            id="dueAt"
            name="dueAt"
            type="datetime-local"
            required
            value={dueAt}
            onChange={(event) => setDueAt(event.target.value)}
            className={fieldClass}
          />
          <p className="mt-1 text-xs text-slate-500">{dict.rentals.dueHelp}</p>
          <FieldError message={state?.fieldErrors?.dueAt} />
        </div>
        <div>
          <Label htmlFor="agreedChargeSar">{dict.rentals.agreedCharge}</Label>
          <input
            id="agreedChargeSar"
            name="agreedChargeSar"
            inputMode="decimal"
            required
            value={charge}
            onChange={(event) => setCharge(event.target.value)}
            className={fieldClass}
          />
          <p className="mt-1 text-xs text-slate-500">{dict.rentals.chargeHelp}</p>
          {suggestion ? (
            <p className="mt-1 text-xs text-slate-600">
              {dict.rentals.suggested}: {suggestion.label}{" "}
              <button type="button" className="font-medium text-blue-800 underline" onClick={() => setCharge(suggestion.input)}>
                {dict.actions.useSuggested}
              </button>
            </p>
          ) : null}
          <FieldError message={state?.fieldErrors?.agreedChargeSar} />
        </div>
        <div>
          <Label htmlFor="notes">
            {dict.common.notes} ({dict.common.optional})
          </Label>
          <input id="notes" name="notes" className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <SubmitButton label={dict.actions.confirmRental} pendingLabel={dict.actions.saving} />
        </div>
      </div>
    </form>
  );
}
