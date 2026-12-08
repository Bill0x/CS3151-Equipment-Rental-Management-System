import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/data/prisma";
import { addHours, toDateTimeLocalValue } from "@/lib/datetime";
import { equipmentService } from "@/services/equipment.service";
import { rentalService } from "@/services/rental.service";
import { dashboardService } from "@/services/dashboard.service";
import { reportService } from "@/services/report.service";
import { wipe, seedBasics } from "../helpers/db";

beforeEach(wipe);
afterAll(() => prisma.$disconnect());

describe("availability search (related SRS test T-14)", () => {
  it("lists only Available items, ordered by id", async () => {
    await seedBasics();
    const ids = (await equipmentService.searchAvailable()).map((e) => e.id);
    expect(ids).toEqual(["EXC-001", "GEN-001"]);
  });

  it("matches case-insensitively on id, name and type", async () => {
    await seedBasics();
    expect((await equipmentService.searchAvailable("exc-001")).map((e) => e.id)).toEqual(["EXC-001"]);
    expect((await equipmentService.searchAvailable("generator a")).map((e) => e.id)).toEqual(["GEN-001"]);
    expect((await equipmentService.searchAvailable("EXCAVATOR")).map((e) => e.id)).toEqual(["EXC-001"]);
  });

  it("never offers a rented or maintenance item, even when it matches", async () => {
    await seedBasics();
    expect(await equipmentService.searchAvailable("GEN-002")).toEqual([]);
    expect(await equipmentService.searchAvailable("GEN-003")).toEqual([]);
  });

  it("filters the full inventory by status and type", async () => {
    await seedBasics();
    expect((await equipmentService.search({ status: "RENTED" })).map((e) => e.id)).toEqual(["GEN-002"]);
    expect((await equipmentService.search({ type: "GENERATOR" })).map((e) => e.id)).toEqual(["GEN-001", "GEN-002", "GEN-003"]);
  });
});

describe("overdue calculation (related SRS test T-06)", () => {
  it("is overdue strictly after the due time, evaluated against the supplied clock", async () => {
    await seedBasics();
    const rental = await prisma.rental.findUniqueOrThrow({ where: { id: "RNT-1" } });
    const justBefore = new Date(rental.dueAt.getTime() - 1);
    const justAfter = new Date(rental.dueAt.getTime() + 1);
    expect(await rentalService.listOverdue(justBefore)).toHaveLength(0);
    expect(await rentalService.listOverdue(rental.dueAt)).toHaveLength(0);
    expect(await rentalService.listOverdue(justAfter)).toHaveLength(1);
  });

  it("flags the overdue attribute on the mapped rental and computes the outstanding balance", async () => {
    await seedBasics();
    const details = await rentalService.getDetails("RNT-1", addHours(new Date(), 1));
    expect(details.overdue).toBe(true);
    expect(details.outstanding).toBe(76000);
    const early = await rentalService.getDetails("RNT-1", addHours(new Date(), -100));
    expect(early.overdue).toBe(false);
  });

  it("a returned rental is no longer listed as overdue", async () => {
    const { ownerActor } = await seedBasics();
    expect(await rentalService.listOverdue()).toHaveLength(1);
    await rentalService.returnEquipment(ownerActor, {
      rentalId: "RNT-1",
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "GOOD",
    });
    expect(await rentalService.listOverdue()).toHaveLength(0);
    expect((await rentalService.getDetails("RNT-1")).overdue).toBe(false);
  });

  it("throws RENTAL_NOT_FOUND for an unknown rental", async () => {
    await seedBasics();
    await expect(rentalService.getDetails("RNT-404")).rejects.toMatchObject({ code: "RENTAL_NOT_FOUND" });
  });
});

describe("dashboard and report aggregates", () => {
  it("dashboard counts equipment by status and sums outstanding balances", async () => {
    await seedBasics();
    const summary = await dashboardService.getSummary();
    expect(summary).toMatchObject({
      equipmentTotal: 4,
      available: 2,
      rented: 1,
      maintenance: 1,
      customers: 1,
      activeRentals: 1,
      overdueCount: 1,
      outstanding: 76000,
      collected: 0,
    });
  });

  it("report reflects utilisation, payments by method and per-type totals", async () => {
    const { ownerActor } = await seedBasics();
    await prisma.payment.create({
      data: { id: "PAY-1", rentalId: "RNT-1", amount: 26000, method: "CASH", balanceAfter: 50000, recordedById: ownerActor.id },
    });
    const report = await reportService.getReport();
    expect(report.utilization).toBe(25);
    expect(report.agreed).toBe(76000);
    expect(report.collected).toBe(26000);
    expect(report.outstanding).toBe(50000);
    expect(report.byMethod).toEqual([{ method: "CASH", count: 1, amount: 26000 }]);
    expect(report.byType).toEqual([
      { type: "EXCAVATOR", total: 1, rented: 0 },
      { type: "GENERATOR", total: 3, rented: 1 },
    ]);
    expect(report).toMatchObject({ active: 1, returned: 0, overdue: 1 });
  });

  it("report on an empty database has zero utilisation instead of dividing by zero", async () => {
    const report = await reportService.getReport();
    expect(report.equipmentTotal).toBe(0);
    expect(report.utilization).toBe(0);
  });
});
