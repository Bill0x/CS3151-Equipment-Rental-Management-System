"use client";

import { useActionState } from "react";
import { createCustomerAction, updateCustomerAction } from "@/actions/customer.actions";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormError, Label, fieldClass } from "@/components/ui";
import type { Dictionary } from "@/lib/i18n/dictionary";

type Values = {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  city: string;
  notes: string;
};

export function CustomerForm({
  dict,
  mode,
  values,
}: {
  dict: Dictionary;
  mode: "create" | "edit";
  values?: Partial<Values>;
}) {
  const action = mode === "create" ? createCustomerAction : updateCustomerAction;
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className="space-y-3 border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">
        {mode === "create" ? dict.customers.createTitle : dict.customers.editTitle}
      </h2>
      <FormError message={state?.fieldErrors ? undefined : state?.message} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="customer-id">{dict.common.id}</Label>
          <input
            id="customer-id"
            name="id"
            required
            readOnly={mode === "edit"}
            defaultValue={values?.id ?? ""}
            className={fieldClass}
          />
          <FieldError message={state?.fieldErrors?.id} />
        </div>
        <div>
          <Label htmlFor="customer-name">{dict.common.name}</Label>
          <input id="customer-name" name="name" required defaultValue={values?.name ?? ""} className={fieldClass} />
          <FieldError message={state?.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="customer-phone">{dict.common.phone}</Label>
          <input id="customer-phone" name="phone" required defaultValue={values?.phone ?? ""} className={fieldClass} />
          <FieldError message={state?.fieldErrors?.phone} />
        </div>
        <div>
          <Label htmlFor="customer-email">{dict.common.email}</Label>
          <input id="customer-email" name="email" type="email" defaultValue={values?.email ?? ""} className={fieldClass} />
          <FieldError message={state?.fieldErrors?.email} />
        </div>
        <div>
          <Label htmlFor="customer-company">{dict.common.company}</Label>
          <input id="customer-company" name="company" defaultValue={values?.company ?? ""} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="customer-city">{dict.common.city}</Label>
          <input id="customer-city" name="city" defaultValue={values?.city ?? ""} className={fieldClass} />
        </div>
      </div>
      <div>
        <Label htmlFor="customer-notes">{dict.common.notes}</Label>
        <textarea id="customer-notes" name="notes" rows={2} defaultValue={values?.notes ?? ""} className={fieldClass} />
      </div>
      <SubmitButton label={dict.actions.save} pendingLabel={dict.actions.saving} />
    </form>
  );
}
