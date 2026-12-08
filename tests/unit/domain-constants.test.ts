import { describe, expect, it } from "vitest";
import {
  EQUIPMENT_STATUSES,
  INITIAL_EQUIPMENT_STATUSES,
  isEquipmentType,
  isInitialStatus,
  isPaymentMethod,
  isRequestStatus,
  isReturnCondition,
  isRole,
} from "@/domain/constants";
import { AppError, ERROR_CODES } from "@/domain/errors";

describe("domain type guards", () => {
  it("accepts only the known roles", () => {
    expect(isRole("OWNER")).toBe(true);
    expect(isRole("CLERK")).toBe(true);
    expect(isRole("ADMIN")).toBe(false);
    expect(isRole("owner")).toBe(false);
  });

  it("equipment may only be created Available or Under maintenance, never Rented", () => {
    expect(isInitialStatus("AVAILABLE")).toBe(true);
    expect(isInitialStatus("MAINTENANCE")).toBe(true);
    expect(isInitialStatus("RENTED")).toBe(false);
    expect([...INITIAL_EQUIPMENT_STATUSES].every((s) => (EQUIPMENT_STATUSES as readonly string[]).includes(s))).toBe(true);
  });

  it("validates equipment type, return condition, payment method and request status", () => {
    expect(isEquipmentType("CRANE")).toBe(true);
    expect(isEquipmentType("SPACESHIP")).toBe(false);
    expect(isReturnCondition("GOOD")).toBe(true);
    expect(isReturnCondition("NEEDS_MAINTENANCE")).toBe(true);
    expect(isReturnCondition("BROKEN")).toBe(false);
    expect(isPaymentMethod("CASH")).toBe(true);
    expect(isPaymentMethod("BITCOIN")).toBe(false);
    expect(isRequestStatus("NEW")).toBe(true);
    expect(isRequestStatus("DONE")).toBe(false);
  });
});

describe("AppError", () => {
  it("carries a machine-readable code and an optional field", () => {
    const error = new AppError("INVALID_DATES", "dueAt");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("AppError");
    expect(error.code).toBe("INVALID_DATES");
    expect(error.field).toBe("dueAt");
    expect(error.message).toBe("INVALID_DATES");
  });

  it("has no duplicate error codes", () => {
    expect(new Set(ERROR_CODES).size).toBe(ERROR_CODES.length);
  });
});
