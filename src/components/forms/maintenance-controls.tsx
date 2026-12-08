"use client";

import { useActionState } from "react";
import { completeMaintenanceAction, startMaintenanceAction } from "@/actions/maintenance.actions";
import { SubmitButton } from "@/components/submit-button";
import { FormError, fieldClass } from "@/components/ui";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function StartMaintenanceForm({ dict, equipmentId }: { dict: Dictionary; equipmentId: string }) {
  const [state, action] = useActionState(startMaintenanceAction, null);
  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input type="hidden" name="equipmentId" value={equipmentId} />
      <input name="reason" placeholder={dict.common.reason} className={fieldClass} />
      <SubmitButton label={dict.actions.markMaintenance} pendingLabel={dict.actions.saving} variant="secondary" />
      <FormError message={state?.message} />
    </form>
  );
}

export function CompleteMaintenanceForm({ dict, equipmentId }: { dict: Dictionary; equipmentId: string }) {
  const [state, action] = useActionState(completeMaintenanceAction, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="equipmentId" value={equipmentId} />
      <SubmitButton label={dict.actions.completeMaintenance} pendingLabel={dict.actions.saving} />
      <FormError message={state?.message} />
    </form>
  );
}
