"use client";

import { useActionState } from "react";
import { createEquipmentAction, updateEquipmentAction } from "@/actions/equipment.actions";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormError, Label, fieldClass } from "@/components/ui";
import { EQUIPMENT_TYPES, INITIAL_EQUIPMENT_STATUSES } from "@/domain/constants";
import type { Dictionary } from "@/lib/i18n/dictionary";

type Values = {
  id: string;
  name: string;
  nameAr: string;
  type: string;
  status: string;
  dailyRateSar: string;
  description: string;
};

export function EquipmentForm({
  dict,
  mode,
  values,
}: {
  dict: Dictionary;
  mode: "create" | "edit";
  values?: Partial<Values>;
}) {
  const action = mode === "create" ? createEquipmentAction : updateEquipmentAction;
  const [state, formAction] = useActionState(action, null);
  const types: Record<string, string> = dict.types;
  return (
    <form action={formAction} className="space-y-3 border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">
        {mode === "create" ? dict.equipment.createTitle : dict.equipment.editTitle}
      </h2>
      <FormError message={state?.fieldErrors ? undefined : state?.message} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="equipment-id">{dict.common.id}</Label>
          <input
            id="equipment-id"
            name="id"
            required
            defaultValue={values?.id ?? ""}
            readOnly={mode === "edit"}
            className={fieldClass}
          />
          <p className="mt-1 text-xs text-slate-500">{dict.equipment.idHelp}</p>
          <FieldError message={state?.fieldErrors?.id} />
        </div>
        <div>
          <Label htmlFor="equipment-type">{dict.common.type}</Label>
          <select id="equipment-type" name="type" defaultValue={values?.type ?? "GENERATOR"} className={fieldClass}>
            {EQUIPMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {types[type]}
              </option>
            ))}
          </select>
          <FieldError message={state?.fieldErrors?.type} />
        </div>
        <div>
          <Label htmlFor="equipment-name">{dict.common.name}</Label>
          <input id="equipment-name" name="name" required defaultValue={values?.name ?? ""} className={fieldClass} />
          <FieldError message={state?.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="equipment-name-ar">{dict.common.nameAr}</Label>
          <input id="equipment-name-ar" name="nameAr" defaultValue={values?.nameAr ?? ""} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="daily-rate">{dict.common.dailyRate}</Label>
          <input
            id="daily-rate"
            name="dailyRateSar"
            inputMode="decimal"
            defaultValue={values?.dailyRateSar ?? "0"}
            className={fieldClass}
          />
          <FieldError message={state?.fieldErrors?.dailyRateSar} />
        </div>
        {mode === "create" ? (
          <div>
            <Label htmlFor="initial-status">{dict.equipment.initialStatus}</Label>
            <select id="initial-status" name="status" defaultValue={values?.status ?? "AVAILABLE"} className={fieldClass}>
              {INITIAL_EQUIPMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === "AVAILABLE" ? dict.status.available : dict.status.maintenance}
                </option>
              ))}
            </select>
            <FieldError message={state?.fieldErrors?.status} />
          </div>
        ) : null}
      </div>
      <div>
        <Label htmlFor="equipment-description">{dict.common.description}</Label>
        <textarea
          id="equipment-description"
          name="description"
          rows={2}
          defaultValue={values?.description ?? ""}
          className={fieldClass}
        />
      </div>
      <SubmitButton label={dict.actions.save} pendingLabel={dict.actions.saving} />
    </form>
  );
}
