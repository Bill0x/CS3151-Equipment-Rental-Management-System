import { describe, expect, it } from "vitest";
import { CHARGE_MAX_HALALAS } from "@/domain/constants";
import { formatSar, halalasToSarInput, normalizeDigits, parseSarToHalalas, remainingBalance } from "@/lib/money";

describe("SAR parsing edge cases", () => {
  it("reads Arabic-Indic and extended Arabic digits", () => {
    expect(normalizeDigits("٤٥٠٫")).toBe("450٫");
    expect(parseSarToHalalas("٤٥٠")).toBe(45000);
    expect(parseSarToHalalas("۱٢٣.٥")).toBe(12350);
  });

  it("accepts thousands separators and a comma decimal", () => {
    expect(parseSarToHalalas("1,500.50")).toBe(150050);
    expect(parseSarToHalalas("12,5")).toBe(1250);
  });

  it("accepts zero and ignores inner spaces", () => {
    expect(parseSarToHalalas("0")).toBe(0);
    expect(parseSarToHalalas(" 1 500 ")).toBe(150000);
  });

  it("enforces the maximum charge", () => {
    expect(parseSarToHalalas(String(CHARGE_MAX_HALALAS / 100))).toBe(CHARGE_MAX_HALALAS);
    expect(parseSarToHalalas(String(CHARGE_MAX_HALALAS / 100 + 1))).toBeNull();
  });

  it.each(["abc", "1.234", "-5", "1e3", "1..5", "."])("rejects %j", (value) => {
    expect(parseSarToHalalas(value)).toBeNull();
  });

  it("does not suffer floating point drift (0.1 + 0.2 style cases)", () => {
    expect(parseSarToHalalas("0.29")).toBe(29);
    expect(parseSarToHalalas("19.99")).toBe(1999);
    expect(parseSarToHalalas("1.1") as number).toBe(110);
  });
});

describe("SAR formatting and balances", () => {
  it("round-trips input text", () => {
    for (const text of ["0", "450", "450.5", "0.05", "1234.99"]) {
      const halalas = parseSarToHalalas(text) as number;
      expect(parseSarToHalalas(halalasToSarInput(halalas))).toBe(halalas);
    }
    expect(halalasToSarInput(45050)).toBe("450.50");
    expect(halalasToSarInput(5)).toBe("0.05");
  });

  it("formats as Saudi riyals with two decimals", () => {
    expect(formatSar(123456, "en")).toMatch(/1,234\.56/);
    expect(formatSar(123456, "en")).toMatch(/SAR|ر\.س/);
    expect(formatSar(0, "en")).toMatch(/0\.00/);
  });

  it("computes the remaining balance, including full payment and overpayment", () => {
    expect(remainingBalance(76000, 0)).toBe(76000);
    expect(remainingBalance(76000, 26000)).toBe(50000);
    expect(remainingBalance(76000, 76000)).toBe(0);
    expect(remainingBalance(76000, 80000)).toBe(-4000);
  });
});
