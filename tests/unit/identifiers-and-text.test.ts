import { describe, expect, it } from "vitest";
import { formatSequence, isValidBusinessId, normalizeBusinessId } from "@/lib/ids";
import { cleanPersonName, isValidPhone, normalizePhone } from "@/lib/phone";
import { firstParam, readString, safeNextPath } from "@/lib/form";
import { cn } from "@/lib/cn";

describe("business identifiers", () => {
  it("formats sequence numbers with a zero-padded width", () => {
    expect(formatSequence("RNT", 1)).toBe("RNT-00001");
    expect(formatSequence("REQ", 42, 4)).toBe("REQ-0042");
    expect(formatSequence("PAY", 123456)).toBe("PAY-123456");
  });

  it("normalises ids to trimmed upper case", () => {
    expect(normalizeBusinessId("  gen-001 ")).toBe("GEN-001");
  });

  it.each(["GEN-001", "A", "cus_1", "X".repeat(20)])("accepts %s", (id) => {
    expect(isValidBusinessId(id)).toBe(true);
  });

  it.each(["", "-GEN", "GEN 001", "GEN/001", "X".repeat(21), "مولد-1"])("rejects %j", (id) => {
    expect(isValidBusinessId(id)).toBe(false);
  });
});

describe("phone numbers and names", () => {
  it("strips spaces, dashes and brackets", () => {
    expect(normalizePhone(" +966 (50) 000-1001 ")).toBe("+966500001001");
  });

  it("accepts 8 to 15 digits with an optional leading plus", () => {
    expect(isValidPhone("0500001001")).toBe(true);
    expect(isValidPhone("+966500001001")).toBe(true);
    expect(isValidPhone("1234567")).toBe(false);
    expect(isValidPhone("1234567890123456")).toBe(false);
    expect(isValidPhone("05000abc01")).toBe(false);
    expect(isValidPhone("")).toBe(false);
  });

  it("collapses whitespace in person names", () => {
    expect(cleanPersonName("  Fahad    Al-Otaibi \n")).toBe("Fahad Al-Otaibi");
  });
});

describe("form helpers", () => {
  it("readString trims strings and ignores files and missing keys", () => {
    const form = new FormData();
    form.set("name", "  Ali ");
    form.set("file", new Blob(["x"]), "x.txt");
    expect(readString(form, "name")).toBe("Ali");
    expect(readString(form, "file")).toBe("");
    expect(readString(form, "missing")).toBe("");
  });

  it("firstParam handles arrays, strings and undefined", () => {
    expect(firstParam(["a", "b"])).toBe("a");
    expect(firstParam([])).toBe("");
    expect(firstParam("x")).toBe("x");
    expect(firstParam(undefined)).toBe("");
  });

  it("safeNextPath only allows local, non-login paths (no open redirect)", () => {
    expect(safeNextPath("/rentals/RNT-00001")).toBe("/rentals/RNT-00001");
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath("https://evil.example")).toBe("/dashboard");
    expect(safeNextPath("//evil.example")).toBe("/dashboard");
    expect(safeNextPath("/login?next=/x")).toBe("/dashboard");
  });

  it("cn merges conflicting Tailwind classes", () => {
    expect(cn("px-2", "px-4", false && "hidden")).toBe("px-4");
  });
});
