import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";
import { currentActor } from "@/services/authorization.service";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await currentActor();
  if (!user) redirect("/login");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <AppShell user={user} dict={dict} locale={locale}>
      {children}
    </AppShell>
  );
}
