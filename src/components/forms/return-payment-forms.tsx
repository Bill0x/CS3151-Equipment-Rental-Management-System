"use client";

import { useActionState } from "react";
import { recordPaymentAction } from "@/actions/payment.actions";
import { returnRentalAction } from "@/actions/rental.actions";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormError, Label, Panel, fieldClass } from "@/components/ui";
import { PAYMENT_METHODS } from "@/domain/constants";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { formatSar } from "@/lib/money";
import type { Locale } from "@/lib/i18n/dictionary";

export function ReturnForm({
  dict,
  rentalId,
  defaultReturnAt,
}: {
  dict: Dictionary;
  rentalId: string;
  defaultReturnAt: string;
}) {
  const [state, action] = useActionState(returnRentalAction, null);
  return (
    <Panel className="p-4">
      <h2 className="text-sm font-semibold text-slate-900">{dict.rentals.returnTitle}</h2>
      <form action={action} className="mt-3 space-y-3">
        <input type="hidden" name="rentalId" value={rentalId} />
        <FormError message={state?.message} />
        <div>
          <Label htmlFor="returnedAt">{dict.rentals.actualReturn}</Label>
          <input
            id="returnedAt"
            name="returnedAt"
            type="datetime-local"
            required
            defaultValue={defaultReturnAt}
            className={fieldClass}
          />
          <FieldError message={state?.fieldErrors?.returnedAt} />
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-medium text-slate-700">{dict.rentals.condition}</legend>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="condition" value="GOOD" required defaultChecked />
              {dict.status.good}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="condition" value="NEEDS_MAINTENANCE" />
              {dict.status.needsMaintenance}
            </label>
          </div>
          <FieldError message={state?.fieldErrors?.condition} />
        </fieldset>
        <SubmitButton label={dict.actions.confirmReturn} pendingLabel={dict.actions.saving} />
      </form>
    </Panel>
  );
}

export function PaymentForm({
  dict,
  locale,
  rentalId,
  outstanding,
}: {
  dict: Dictionary;
  locale: Locale;
  rentalId: string;
  outstanding: number;
}) {
  const [state, action] = useActionState(recordPaymentAction, null);
  return (
    <Panel className="p-4">
      <h2 className="text-sm font-semibold text-slate-900">{dict.rentals.recordPaymentTitle}</h2>
      <p className="mt-1 text-sm text-slate-500">
        {dict.rentals.balanceRemaining}: {formatSar(outstanding, locale)}
      </p>
      <form action={action} className="mt-3 space-y-3">
        <input type="hidden" name="rentalId" value={rentalId} />
        <FormError message={state?.message} />
        <div>
          <Label htmlFor="amountSar">{dict.common.amount}</Label>
          <input id="amountSar" name="amountSar" inputMode="decimal" required className={fieldClass} />
          <FieldError message={state?.fieldErrors?.amountSar} />
        </div>
        <div>
          <Label htmlFor="method">{dict.common.method}</Label>
          <select id="method" name="method" className={fieldClass} defaultValue="CASH">
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method === "CASH"
                  ? dict.payments.methodCash
                  : method === "BANK_TRANSFER"
                    ? dict.payments.methodTransfer
                    : dict.payments.methodCard}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">{dict.payments.cardHelp}</p>
        </div>
        <div>
          <Label htmlFor="reference">
            {dict.common.reference} ({dict.common.optional})
          </Label>
          <input id="reference" name="reference" className={fieldClass} />
        </div>
        <SubmitButton label={dict.actions.recordPayment} pendingLabel={dict.actions.saving} />
      </form>
    </Panel>
  );
}
