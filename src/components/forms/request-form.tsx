"use client";

import { useActionState } from "react";
import { submitRequestAction } from "@/actions/request.actions";
import { SubmitButton } from "@/components/submit-button";
import { typeLabel } from "@/components/status-badge";
import { FieldError, FormError, Label, fieldClass } from "@/components/ui";
import type { Dictionary, Locale } from "@/lib/i18n/dictionary";

export function RequestForm({
  dict,
  locale,
  equipment,
  defaults,
}: {
  dict: Dictionary;
  locale: Locale;
  equipment: { id: string; name: string; nameAr: string | null; type: string }[];
  defaults: { start: string; end: string };
}) {
  const [state, action] = useActionState(submitRequestAction, null);
  return (
    <form action={action} className="space-y-3 border border-slate-200 bg-white p-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{dict.requests.publicTitle}</h2>
        <p className="mt-1 text-sm text-slate-500">{dict.requests.publicHelp}</p>
      </div>
      <FormError message={state?.message} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="request-equipment">{dict.common.equipment}</Label>
          <select id="request-equipment" name="equipmentId" required className={fieldClass} defaultValue={equipment[0]?.id}>
            {equipment.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {locale === "ar" && item.nameAr ? item.nameAr : item.name} ({typeLabel(item.type, dict)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="customerName">{dict.common.name}</Label>
          <input id="customerName" name="customerName" required className={fieldClass} />
          <FieldError message={state?.fieldErrors?.customerName} />
        </div>
        <div>
          <Label htmlFor="customerPhone">{dict.common.phone}</Label>
          <input id="customerPhone" name="customerPhone" required className={fieldClass} />
          <FieldError message={state?.fieldErrors?.customerPhone} />
        </div>
        <div>
          <Label htmlFor="desiredStart">{dict.requests.desiredStart}</Label>
          <input id="desiredStart" name="desiredStart" type="datetime-local" required defaultValue={defaults.start} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="desiredEnd">{dict.requests.desiredEnd}</Label>
          <input id="desiredEnd" name="desiredEnd" type="datetime-local" required defaultValue={defaults.end} className={fieldClass} />
          <FieldError message={state?.fieldErrors?.desiredEnd} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="message">
            {dict.requests.message} ({dict.common.optional})
          </Label>
          <textarea id="message" name="message" rows={2} className={fieldClass} />
        </div>
      </div>
      <SubmitButton label={dict.actions.submitRequest} pendingLabel={dict.actions.saving} />
    </form>
  );
}
