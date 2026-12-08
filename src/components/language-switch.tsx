"use client";

import { setLocaleAction } from "@/actions/locale.actions";
import type { Locale } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/cn";

export function LanguageSwitch({ locale }: { locale: Locale }) {
  return (
    <div className="inline-flex border border-slate-300 bg-white text-sm">
      <LocaleButton locale="en" current={locale} label="EN" />
      <LocaleButton locale="ar" current={locale} label="ع" />
    </div>
  );
}

function LocaleButton({ locale, current, label }: { locale: Locale; current: Locale; label: string }) {
  return (
    <form action={setLocaleAction}>
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        className={cn(
          "px-2.5 py-1.5 font-medium",
          current === locale ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50",
        )}
        aria-pressed={current === locale}
      >
        {label}
      </button>
    </form>
  );
}
