"use client";

import { useActionState } from "react";
import { loginAction } from "@/actions/auth.actions";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormError, Label, fieldClass } from "@/components/ui";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function LoginForm({ dict, nextPath }: { dict: Dictionary; nextPath: string }) {
  const [state, action] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <FormError message={state?.message} />
      <div>
        <Label htmlFor="email">{dict.common.email}</Label>
        <input id="email" name="email" type="email" autoComplete="username" required className={fieldClass} />
      </div>
      <div>
        <Label htmlFor="password">{dict.common.password}</Label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={fieldClass}
        />
        <FieldError message={state?.fieldErrors?.password} />
      </div>
      <SubmitButton label={dict.actions.login} pendingLabel={dict.actions.saving} />
    </form>
  );
}
