import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "@/domain/constants";
import type { Locale } from "@/lib/i18n/dictionary";

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  return jar.get(LOCALE_COOKIE)?.value === "ar" ? "ar" : "en";
}
