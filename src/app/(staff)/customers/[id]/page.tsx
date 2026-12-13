import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/forms/customer-form";
import { PageHeader, buttonClass } from "@/components/ui";
import { AppError } from "@/domain/errors";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { customerService } from "@/services/customer.service";

export const dynamic = "force-dynamic";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  let customer;
  try {
    customer = await customerService.get(id);
  } catch (error) {
    if (error instanceof AppError && error.code === "CUSTOMER_NOT_FOUND") notFound();
    throw error;
  }

  return (
    <>
      <PageHeader
        title={dict.customers.editTitle}
        description={customer.id}
        actions={
          <Link href="/customers" className={buttonClass("secondary")}>
            {dict.actions.back}
          </Link>
        }
      />
      <CustomerForm
        dict={dict}
        mode="edit"
        values={{
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email ?? "",
          company: customer.company ?? "",
          city: customer.city ?? "",
          notes: customer.notes ?? "",
        }}
      />
    </>
  );
}
