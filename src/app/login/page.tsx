import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { LanguageSwitch } from "@/components/language-switch";
import { roleLabel } from "@/components/status-badge";
import { DEMO_ACCOUNTS } from "@/domain/demo";
import { firstParam, safeNextPath } from "@/lib/form";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { currentActor } from "@/services/authorization.service";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await currentActor()) redirect("/dashboard");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const nextPath = safeNextPath(firstParam((await searchParams).next));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="text-sm font-medium text-blue-800">
          {dict.nav.catalog}
        </Link>
        <LanguageSwitch locale={locale} />
      </div>
      <div className="border border-slate-200 bg-white p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{dict.university}</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{dict.auth.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{dict.auth.subtitle}</p>
        <div className="mt-6">
          <LoginForm dict={dict} nextPath={nextPath} />
        </div>
      </div>
      <section className="mt-4 border border-dashed border-slate-300 bg-slate-50 p-4">
        <h2 className="text-sm font-semibold text-slate-900">{dict.common.demoCredentials}</h2>
        <ul className="mt-2 space-y-2 text-sm text-slate-700">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email}>
              <span className="font-medium">{roleLabel(account.role, dict)}:</span> {account.email}
              <span className="text-slate-500"> / {account.password}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">{dict.demoNotice}</p>
      </section>
    </main>
  );
}
