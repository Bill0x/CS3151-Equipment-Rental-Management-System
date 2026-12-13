import Link from "next/link";
import { CustomerForm } from "@/components/forms/customer-form";
import { PageHeader, buttonClass } from "@/components/ui";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

export default async function NewCustomerPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <>
      <PageHeader
        title={dict.customers.createTitle}
        description={dict.customers.subtitle}
        actions={
          <Link href="/customers" className={buttonClass("secondary")}>
            {dict.actions.back}
          </Link>
        }
      />
      <CustomerForm dict={dict} mode="create" />
    </>
  );
}
