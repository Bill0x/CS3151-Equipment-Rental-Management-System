import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";

export default async function NotFound() {
  const dict = getDictionary(await getLocale());
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-start justify-center px-6">
      <p className="text-sm font-medium text-blue-800">{dict.appName}</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">404</h1>
      <p className="mt-2 text-sm text-slate-600">{dict.errors.UNEXPECTED}</p>
      <Link href="/" className={`${buttonClass("secondary")} mt-6`}>
        {dict.nav.catalog}
      </Link>
    </main>
  );
}
