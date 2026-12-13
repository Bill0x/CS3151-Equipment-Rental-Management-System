import { redirect } from "next/navigation";
import { LanguageSwitch } from "@/components/language-switch";
import { roleLabel } from "@/components/status-badge";
import { PageHeader, Panel } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { currentActor } from "@/services/authorization.service";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await currentActor();
  if (!user) redirect("/login");
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <>
      <PageHeader title={dict.settings.title} description={dict.settings.subtitle} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">{dict.common.language}</h2>
          <p className="mt-1 text-sm text-slate-600">{dict.settings.languageHelp}</p>
          <div className="mt-3">
            <LanguageSwitch locale={locale} />
          </div>
          <p className="mt-4 text-xs text-slate-500">{dict.common.timezoneNote}</p>
        </Panel>
        <Panel className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">{dict.common.signedInAs}</h2>
          <p className="mt-2 text-sm font-medium text-slate-900">{user.name}</p>
          <p className="text-sm text-slate-600">
            {roleLabel(user.role, dict)} · {user.email}
          </p>
          <p className="mt-4 text-sm text-slate-600">{dict.settings.about}</p>
          <p className="mt-3 text-sm text-slate-600">{dict.settings.outOfScope}</p>
        </Panel>
      </div>
      <p className="mt-6 text-xs text-slate-500">{dict.demoNotice}</p>
    </>
  );
}
