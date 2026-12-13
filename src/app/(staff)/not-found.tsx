import Link from "next/link";
import { EmptyState, PageHeader, buttonClass } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";

export default async function StaffNotFound() {
  const dict = getDictionary(await getLocale());
  return (
    <>
      <PageHeader title="404" description={dict.errors.UNEXPECTED} />
      <div className="border border-slate-200 bg-white">
        <EmptyState title={dict.common.noRecords} />
      </div>
      <Link href="/dashboard" className={`${buttonClass("secondary")} mt-4`}>
        {dict.nav.dashboard}
      </Link>
    </>
  );
}
