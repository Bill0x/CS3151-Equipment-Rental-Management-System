import { describe, expect, it } from "vitest";
import { addHours, formatDate, formatDateTime, parseRiyadhInput, rentalDays, toDateTimeLocalValue } from "@/lib/datetime";

describe("Riyadh date-time input", () => {
  it("reads a datetime-local value as Asia/Riyadh (UTC+3)", () => {
    expect(parseRiyadhInput("2026-12-08T12:30")?.toISOString()).toBe("2026-12-08T09:30:00.000Z");
  });

  it("accepts seconds and surrounding whitespace", () => {
    expect(parseRiyadhInput("  2026-12-08T00:00:30 ")?.toISOString()).toBe("2026-12-07T21:00:30.000Z");
  });

  it.each(["", "2026-12-08", "2026-12-08 12:30", "08/12/2026T12:30", "2026-13-40T99:99", "not a date"])(
    "rejects %j",
    (value) => {
      expect(parseRiyadhInput(value)).toBeNull();
    },
  );

  it("round-trips through toDateTimeLocalValue", () => {
    const original = "2027-01-31T23:45";
    const parsed = parseRiyadhInput(original);
    expect(parsed).not.toBeNull();
    expect(toDateTimeLocalValue(parsed as Date)).toBe(original);
  });

  it("formats in Riyadh time regardless of the server zone", () => {
    const instant = new Date("2026-12-08T21:30:00.000Z"); // already 9 Dec in Riyadh
    expect(toDateTimeLocalValue(instant)).toBe("2026-12-09T00:30");
    expect(formatDate(instant, "en")).toContain("9");
    expect(formatDateTime(instant, "en")).toMatch(/00:30/);
  });
});

describe("addHours", () => {
  it("adds and subtracts whole and fractional hours", () => {
    const base = new Date("2026-12-08T00:00:00.000Z");
    expect(addHours(base, 24).toISOString()).toBe("2026-12-09T00:00:00.000Z");
    expect(addHours(base, -1.5).toISOString()).toBe("2026-12-07T22:30:00.000Z");
  });
});

describe("rentalDays (billing days guide)", () => {
  const start = new Date("2026-12-08T09:00:00.000Z");

  it("bills at least one day, even for a zero or negative span", () => {
    expect(rentalDays(start, start)).toBe(1);
    expect(rentalDays(start, addHours(start, -5))).toBe(1);
  });

  it("rounds a partial day up", () => {
    expect(rentalDays(start, addHours(start, 1))).toBe(1);
    expect(rentalDays(start, addHours(start, 24))).toBe(1);
    expect(rentalDays(start, addHours(start, 24.01))).toBe(2);
    expect(rentalDays(start, addHours(start, 72))).toBe(3);
  });
});
