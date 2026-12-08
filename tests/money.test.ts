import { describe, expect, it } from "vitest";
import { halalasToSarInput, parseSarToHalalas, remainingBalance } from "@/lib/money";

describe("SAR amounts", () => {
  it("parses whole and decimal riyals into halalas without floating point", () => {
    expect(parseSarToHalalas("19.99")).toBe(1999);
    expect(parseSarToHalalas("1500")).toBe(150000);
    expect(parseSarToHalalas("1,500.50")).toBe(150050);
    expect(parseSarToHalalas("١٥٠")).toBe(15000);
    expect(parseSarToHalalas("10,5")).toBe(1050);
    expect(parseSarToHalalas("0")).toBe(0);
  });

  it("rejects negative, blank, and overly precise amounts", () => {
    expect(parseSarToHalalas("-5")).toBeNull();
    expect(parseSarToHalalas("")).toBeNull();
    expect(parseSarToHalalas("1.234")).toBeNull();
    expect(parseSarToHalalas("abc")).toBeNull();
  });

  it("formats halalas back to a SAR input and computes the remaining balance", () => {
    expect(halalasToSarInput(1999)).toBe("19.99");
    expect(halalasToSarInput(150000)).toBe("1500");
    expect(remainingBalance(10000, 4000)).toBe(6000);
  });
});
