import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/data/prisma";
import { addHours, toDateTimeLocalValue } from "@/lib/datetime";
import { maintenanceService } from "@/services/maintenance.service";
import { rentalService } from "@/services/rental.service";
import { wipe, seedBasics } from "../helpers/db";

beforeEach(wipe);
afterAll(() => prisma.$disconnect());

async function status(id: string) {
  return (await prisma.equipment.findUniqueOrThrow({ where: { id } })).status;
}

describe("equipment status transitions (state diagram: Available → Rented → Available | Maintenance)", () => {
  it("walks the full life cycle: rent, return needing maintenance, complete maintenance", async () => {
    const { ownerActor } = await seedBasics();
    expect(await status("GEN-001")).toBe("AVAILABLE");

    const rental = await rentalService.create(ownerActor, {
      customerId: "CUS-1",
      equipmentId: "GEN-001",
      startAt: toDateTimeLocalValue(addHours(new Date(), -2)),
      dueAt: toDateTimeLocalValue(addHours(new Date(), 22)),
      agreedChargeSar: "450",
    });
    expect(await status("GEN-001")).toBe("RENTED");

    await rentalService.returnEquipment(ownerActor, {
      rentalId: rental.id,
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "needs_maintenance",
    });
    expect(await status("GEN-001")).toBe("MAINTENANCE");
    const log = await prisma.maintenanceLog.findFirstOrThrow({ where: { equipmentId: "GEN-001" } });
    expect(log.source).toBe("RETURN");
    expect(log.rentalId).toBe(rental.id);
    expect(log.completedAt).toBeNull();

    await maintenanceService.complete(ownerActor, "gen-001");
    expect(await status("GEN-001")).toBe("AVAILABLE");
    const closed = await prisma.maintenanceLog.findFirstOrThrow({ where: { equipmentId: "GEN-001" } });
    expect(closed.completedAt).not.toBeNull();
    expect(closed.completedById).toBe(ownerActor.id);
  });

  it("a good return makes the item available again without a maintenance log", async () => {
    const { ownerActor } = await seedBasics();
    await rentalService.returnEquipment(ownerActor, {
      rentalId: "RNT-1",
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "GOOD",
    });
    expect(await status("GEN-002")).toBe("AVAILABLE");
    expect(await prisma.maintenanceLog.count({ where: { equipmentId: "GEN-002" } })).toBe(0);
    const rental = await prisma.rental.findUniqueOrThrow({ where: { id: "RNT-1" } });
    expect(rental.status).toBe("RETURNED");
    expect(rental.returnedById).toBe(ownerActor.id);
  });

  it("an item cannot move from Available to Available or from Maintenance to Maintenance", async () => {
    const { ownerActor } = await seedBasics();
    await expect(maintenanceService.complete(ownerActor, "GEN-001")).rejects.toMatchObject({ code: "NOT_UNDER_MAINTENANCE" });
    await expect(maintenanceService.start(ownerActor, "GEN-003")).rejects.toMatchObject({ code: "NOT_AVAILABLE_FOR_MAINTENANCE" });
  });

  it("a rented item cannot be sent to or released from maintenance", async () => {
    const { ownerActor } = await seedBasics();
    await expect(maintenanceService.start(ownerActor, "GEN-002")).rejects.toMatchObject({ code: "ACTIVE_RENTAL_BLOCKS_STATUS" });
    await expect(maintenanceService.complete(ownerActor, "GEN-002")).rejects.toMatchObject({ code: "ACTIVE_RENTAL_BLOCKS_STATUS" });
    expect(await status("GEN-002")).toBe("RENTED");
  });

  it("only the owner may change maintenance status; the clerk is refused (related SRS test T-13)", async () => {
    const { ownerActor, clerkActor } = await seedBasics();
    await expect(maintenanceService.start(clerkActor, "GEN-001", "x")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(maintenanceService.complete(clerkActor, "GEN-003")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await maintenanceService.start(ownerActor, "GEN-001", "  oil change ");
    expect(await status("GEN-001")).toBe("MAINTENANCE");
    const log = await prisma.maintenanceLog.findFirstOrThrow({ where: { equipmentId: "GEN-001" } });
    expect(log).toMatchObject({ source: "MANUAL", reason: "oil change" });
  });

  it("rejects unknown equipment and over-long reasons", async () => {
    const { ownerActor } = await seedBasics();
    await expect(maintenanceService.start(ownerActor, "NOPE-1")).rejects.toMatchObject({ code: "EQUIPMENT_NOT_FOUND" });
    await expect(maintenanceService.start(ownerActor, "")).rejects.toMatchObject({ code: "EQUIPMENT_NOT_FOUND" });
    await expect(maintenanceService.start(ownerActor, "GEN-001", "x".repeat(501))).rejects.toMatchObject({ code: "VALIDATION" });
    expect(await status("GEN-001")).toBe("AVAILABLE");
  });
});
