import { CHARGE_MAX_HALALAS } from "@/domain/constants";

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EXTENDED_ARABIC = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_INDIC.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(EXTENDED_ARABIC.indexOf(digit)));
}

/**
 * Parses a SAR amount typed by staff into integer halalas.
 * Accepts "1500", "1500.50", "1,500.50", Arabic-Indic digits, and a comma decimal.
 * Returns null when the text is not a nonnegative amount with at most two decimals.
 */
export function parseSarToHalalas(input: string): number | null {
  let value = normalizeDigits(input).trim().replace(/\s/g, "");
  if (!value) return null;
  if (value.includes(",") && !value.includes(".")) {
    value = value.replace(",", ".");
  }
  value = value.replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const halalas = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(halalas) || halalas > CHARGE_MAX_HALALAS) return null;
  return halalas;
}

export function remainingBalance(agreedCharge: number, paidHalalas: number): number {
  return agreedCharge - paidHalalas;
}

export function formatSar(halalas: number, locale: "en" | "ar"): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en-SA", {
    style: "currency",
    currency: "SAR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

export function halalasToSarInput(halalas: number): string {
  const whole = Math.trunc(halalas / 100);
  const fraction = String(Math.abs(halalas % 100)).padStart(2, "0");
  return fraction === "00" ? String(whole) : `${whole}.${fraction}`;
}
