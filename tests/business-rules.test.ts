import bcrypt from "bcryptjs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/data/prisma";
import { withTransaction } from "@/data/transaction";
import { addHours, toDateTimeLocalValue } from "@/lib/datetime";
import { signSessionToken } from "@/lib/auth/token";
import { actorFromSessionToken } from "@/services/authorization.service";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";
import { equipmentService } from "@/services/equipment.service";
import { maintenanceService } from "@/services/maintenance.service";
import { paymentService } from "@/services/payment.service";
import { rentalService } from "@/services/rental.service";
import type { Actor } from "@/services/authorization.service";
import { AppError } from "@/domain/errors";

async function wipe() {
  await prisma.payment.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.rentalRequest.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.counter.deleteMany();
}

async function seed() {
  const owner = await prisma.user.create({
    data: {
      email: "owner@example.com",
      name: "Hanan Al-Saadi",
      role: "OWNER",
      passwordHash: await bcrypt.hash("Owner#3151", 4),
    },
  });
  const clerk = await prisma.user.create({
    data: {
      email: "clerk@example.com",
      name: "Youssef Al-Najjar",
      role: "CLERK",
      passwordHash: await bcrypt.hash("Clerk#3151", 4),
    },
  });
  await prisma.customer.create({ data: { id: "CUS-1", name: "Fahad Al-Otaibi", phone: "0500001001" } });
  await prisma.equipment.createMany({
    data: [
      { id: "GEN-001", name: "Caterpillar Diesel Generator", nameAr: "مولد", type: "GENERATOR", status: "AVAILABLE", dailyRate: 45000 },
      { id: "GEN-002", name: "Rented Generator", type: "GENERATOR", status: "RENTED", dailyRate: 38000 },
      { id: "GEN-003", name: "Workshop Generator", type: "GENERATOR", status: "MAINTENANCE", dailyRate: 22000 },
      { id: "EXC-001", name: "Komatsu Excavator", type: "EXCAVATOR", status: "AVAILABLE", dailyRate: 95000 },
    ],
  });
  await prisma.rental.create({
    data: {
      id: "RNT-1",
      customerId: "CUS-1",
      equipmentId: "GEN-002",
      startAt: addHours(new Date(), -48),
      dueAt: addHours(new Date(), -2),
      agreedCharge: 76000,
      status: "ACTIVE",
      createdById: owner.id,
    },
  });
  const ownerActor: Actor = { id: owner.id, email: owner.email, name: owner.name, role: "OWNER" };
  const clerkActor: Actor = { id: clerk.id, email: clerk.email, name: clerk.name, role: "CLERK" };
  return { owner, clerk, ownerActor, clerkActor };
}

function rentalInput(overrides: Partial<{ equipmentId: string; startAt: string; dueAt: string; agreedChargeSar: string; customerId: string }> = {}) {
  return {
    customerId: "CUS-1",
    equipmentId: "GEN-001",
    startAt: toDateTimeLocalValue(addHours(new Date(), -1)),
    dueAt: toDateTimeLocalValue(addHours(new Date(), 24)),
    agreedChargeSar: "450",
    ...overrides,
  };
}

beforeEach(async () => {
  await wipe();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("rentals", () => {
  it("creates a rental and marks the equipment rented", async () => {
    const { ownerActor } = await seed();
    const rental = await rentalService.create(ownerActor, rentalInput());
    expect(rental.id).toMatch(/^RNT-/);
    expect(rental.dueAt.getTime()).toBeGreaterThan(rental.startAt.getTime());
    const equipment = await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } });
    expect(equipment.status).toBe("RENTED");
  });

  it("rejects a due time that does not follow the start, including equal times", async () => {
    const { ownerActor } = await seed();
    const startAt = toDateTimeLocalValue(addHours(new Date(), 1));
    await expect(
      rentalService.create(ownerActor, rentalInput({ startAt, dueAt: toDateTimeLocalValue(addHours(new Date(), -1)) })),
    ).rejects.toMatchObject({ code: "INVALID_DATES" });
    await expect(rentalService.create(ownerActor, rentalInput({ startAt, dueAt: startAt }))).rejects.toMatchObject({
      code: "INVALID_DATES",
    });
    const equipment = await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } });
    expect(equipment.status).toBe("AVAILABLE");
  });

  it("rejects a missing customer, missing equipment, maintenance equipment, and a negative charge", async () => {
    const { ownerActor } = await seed();
    await expect(rentalService.create(ownerActor, rentalInput({ customerId: "CUS-404" }))).rejects.toMatchObject({
      code: "CUSTOMER_NOT_FOUND",
    });
    await expect(rentalService.create(ownerActor, rentalInput({ equipmentId: "NO-1" }))).rejects.toMatchObject({
      code: "EQUIPMENT_NOT_FOUND",
    });
    await expect(rentalService.create(ownerActor, rentalInput({ equipmentId: "GEN-003" }))).rejects.toMatchObject({
      code: "EQUIPMENT_UNAVAILABLE",
    });
    await expect(rentalService.create(ownerActor, rentalInput({ agreedChargeSar: "-1" }))).rejects.toMatchObject({
      code: "INVALID_CHARGE",
    });
    expect(await prisma.rental.count({ where: { equipmentId: "GEN-001" } })).toBe(0);
  });

  it("allows a zero agreed charge", async () => {
    const { clerkActor } = await seed();
    const rental = await rentalService.create(clerkActor, rentalInput({ agreedChargeSar: "0" }));
    expect(rental.agreedCharge).toBe(0);
  });

  it("rejects a second rental of the same item, including two concurrent attempts", async () => {
    const { ownerActor } = await seed();
    await rentalService.create(ownerActor, rentalInput());
    await expect(rentalService.create(ownerActor, rentalInput({ agreedChargeSar: "100" }))).rejects.toBeInstanceOf(AppError);
    await expect(rentalService.create(ownerActor, rentalInput())).rejects.toMatchObject({ code: "EQUIPMENT_UNAVAILABLE" });

    await wipe();
    const { ownerActor: owner } = await seed();
    const results = await Promise.allSettled([
      rentalService.create(owner, rentalInput()),
      rentalService.create(owner, rentalInput()),
    ]);
    const succeeded = results.filter((result) => result.status === "fulfilled");
    expect(succeeded).toHaveLength(1);
    expect(await prisma.rental.count({ where: { equipmentId: "GEN-001", status: "ACTIVE" } })).toBe(1);
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("RENTED");
  });

  it("lists only active rentals past their due time as overdue", async () => {
    const { ownerActor } = await seed();
    const overdue = await rentalService.listOverdue();
    expect(overdue.map((rental) => rental.id)).toEqual(["RNT-1"]);
    const fresh = await rentalService.create(ownerActor, rentalInput({ equipmentId: "EXC-001" }));
    const again = await rentalService.listOverdue();
    expect(again.map((rental) => rental.id)).not.toContain(fresh.id);
    expect(again[0]).toMatchObject({
      equipmentId: "GEN-002",
      customer: { name: "Fahad Al-Otaibi", phone: "0500001001" },
    });
  });

  it("returns equipment as available or under maintenance and rejects a second return", async () => {
    const { ownerActor } = await seed();
    const rental = await rentalService.create(ownerActor, rentalInput());
    const good = await rentalService.returnEquipment(ownerActor, {
      rentalId: rental.id,
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "GOOD",
    });
    expect(good.status).toBe("RETURNED");
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("AVAILABLE");
    await expect(
      rentalService.returnEquipment(ownerActor, {
        rentalId: rental.id,
        returnedAt: toDateTimeLocalValue(new Date()),
        condition: "GOOD",
      }),
    ).rejects.toMatchObject({ code: "DUPLICATE_RETURN" });

    const second = await rentalService.create(ownerActor, rentalInput());
    await rentalService.returnEquipment(ownerActor, {
      rentalId: second.id,
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "NEEDS_MAINTENANCE",
    });
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("MAINTENANCE");
    expect(await prisma.maintenanceLog.count({ where: { equipmentId: "GEN-001", completedAt: null } })).toBe(1);
  });

  it("rejects an invalid condition, a return before the start, and a future return", async () => {
    const { ownerActor } = await seed();
    const rental = await rentalService.create(ownerActor, rentalInput());
    await expect(
      rentalService.returnEquipment(ownerActor, {
        rentalId: rental.id,
        returnedAt: toDateTimeLocalValue(new Date()),
        condition: "BROKEN",
      }),
    ).rejects.toMatchObject({ code: "INVALID_CONDITION" });
    await expect(
      rentalService.returnEquipment(ownerActor, {
        rentalId: rental.id,
        returnedAt: toDateTimeLocalValue(addHours(new Date(), -5)),
        condition: "GOOD",
      }),
    ).rejects.toMatchObject({ code: "INVALID_RETURN_DATE" });
    await expect(
      rentalService.returnEquipment(ownerActor, {
        rentalId: rental.id,
        returnedAt: toDateTimeLocalValue(addHours(new Date(), 3)),
        condition: "GOOD",
      }),
    ).rejects.toMatchObject({ code: "INVALID_RETURN_DATE" });
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("RENTED");
  });

  it("rolls back an equipment status change when the transaction fails", async () => {
    await seed();
    await expect(
      withTransaction(async (tx) => {
        await tx.equipment.update({ where: { id: "GEN-001" }, data: { status: "RENTED" } });
        await tx.equipment.update({ where: { id: "GEN-001" }, data: { status: "BROKEN" } });
      }),
    ).rejects.toThrow();
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("AVAILABLE");
  });

  it("completes one create and one return locally in under three seconds", async () => {
    const { ownerActor } = await seed();
    const started = Date.now();
    const rental = await rentalService.create(ownerActor, rentalInput());
    await rentalService.returnEquipment(ownerActor, {
      rentalId: rental.id,
      returnedAt: toDateTimeLocalValue(new Date()),
      condition: "GOOD",
    });
    const elapsed = Date.now() - started;
    expect(elapsed).toBeLessThan(3000);
  });
});

describe("payments", () => {
  it("rejects a zero or over-balance payment and keeps the earlier receipt balance", async () => {
    const { ownerActor } = await seed();
    const rental = await rentalService.create(ownerActor, rentalInput({ agreedChargeSar: "100" }));
    await expect(paymentService.record(ownerActor, { rentalId: rental.id, amountSar: "0", method: "CASH" })).rejects.toMatchObject({
      code: "INVALID_PAYMENT_AMOUNT",
    });
    await expect(paymentService.record(ownerActor, { rentalId: rental.id, amountSar: "100.01", method: "CASH" })).rejects.toMatchObject({
      code: "PAYMENT_EXCEEDS_BALANCE",
    });
    const first = await paymentService.record(ownerActor, { rentalId: rental.id, amountSar: "40", method: "CASH" });
    expect(first.balanceAfter).toBe(6000);
    await expect(paymentService.record(ownerActor, { rentalId: rental.id, amountSar: "60.01", method: "BANK_TRANSFER" })).rejects.toMatchObject({
      code: "PAYMENT_EXCEEDS_BALANCE",
    });
    const second = await paymentService.record(ownerActor, {
      rentalId: rental.id,
      amountSar: "60",
      method: "CARD_TERMINAL",
    });
    expect(second.balanceAfter).toBe(0);
    const receipt = await paymentService.getReceipt(first.id);
    expect(receipt).toMatchObject({
      id: first.id,
      rentalId: rental.id,
      amount: 4000,
      balanceAfter: 6000,
      method: "CASH",
    });
    expect(receipt.paidAt).toBeInstanceOf(Date);
    const details = await rentalService.getDetails(rental.id);
    expect(details.outstanding).toBe(0);
  });
});

describe("customers and equipment", () => {
  it("keeps customer and equipment ids, and blocks manual status changes during an active rental", async () => {
    const { ownerActor, clerkActor } = await seed();
    await expect(customerService.create({ id: "CUS-1", name: "Other", phone: "0500001002" })).rejects.toMatchObject({
      code: "CUSTOMER_ID_TAKEN",
    });
    await expect(customerService.create({ id: "CUS-2", name: "  ", phone: "0500001002" })).rejects.toMatchObject({
      code: "CUSTOMER_NAME_REQUIRED",
    });
    const created = await customerService.create({ id: "cus-2", name: "Sara Al-Zahrani", phone: "0500001002" });
    expect(created.id).toBe("CUS-2");
    await customerService.update("CUS-2", { name: "Sara Updated", phone: "0500001099" });
    const rental = await rentalService.create(clerkActor, rentalInput({ customerId: "CUS-2", equipmentId: "EXC-001" }));
    expect((await prisma.rental.findUniqueOrThrow({ where: { id: rental.id } })).customerId).toBe("CUS-2");

    const equipment = await equipmentService.create(ownerActor, {
      id: "gen-010",
      name: "New Generator",
      type: "GENERATOR",
      status: "AVAILABLE",
      dailyRateSar: "10",
    });
    expect(equipment.id).toBe("GEN-010");
    await equipmentService.update("GEN-001", { name: "Renamed Generator", type: "GENERATOR", dailyRateSar: "500" });
    const renamed = await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } });
    expect(renamed.name).toBe("Renamed Generator");
    expect(renamed.status).toBe("AVAILABLE");

    const active = await rentalService.create(ownerActor, rentalInput());
    await expect(maintenanceService.start(ownerActor, "GEN-001", "Oil change")).rejects.toMatchObject({
      code: "ACTIVE_RENTAL_BLOCKS_STATUS",
    });
    expect(active.equipmentId).toBe("GEN-001");
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "GEN-001" } })).status).toBe("RENTED");
  });

  it("lets the owner maintain available equipment and refuses a clerk", async () => {
    const { ownerActor, clerk, clerkActor } = await seed();
    await expect(maintenanceService.start(clerkActor, "EXC-001")).rejects.toMatchObject({ code: "FORBIDDEN" });
    const token = await signSessionToken({
      sub: clerk.id,
      email: clerk.email,
      name: clerk.name,
      role: "OWNER",
    });
    const actor = await actorFromSessionToken(token);
    expect(actor.role).toBe("CLERK");
    await expect(maintenanceService.complete(actor, "GEN-003")).rejects.toMatchObject({ code: "FORBIDDEN" });

    await maintenanceService.start(ownerActor, "EXC-001", "Track check");
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "EXC-001" } })).status).toBe("MAINTENANCE");
    await expect(rentalService.create(ownerActor, rentalInput({ equipmentId: "EXC-001" }))).rejects.toMatchObject({
      code: "EQUIPMENT_UNAVAILABLE",
    });
    await maintenanceService.complete(ownerActor, "EXC-001");
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: "EXC-001" } })).status).toBe("AVAILABLE");
    await expect(maintenanceService.complete(ownerActor, "EXC-001")).rejects.toMatchObject({
      code: "NOT_UNDER_MAINTENANCE",
    });
  });

  it("searches available equipment by id, name, or type and returns none when nothing matches", async () => {
    await seed();
    const byType = await equipmentService.searchAvailable("generator");
    expect(byType.map((item) => item.id).sort()).toEqual(["GEN-001"]);
    expect(byType.every((item) => item.status === "AVAILABLE")).toBe(true);
    const byName = await equipmentService.searchAvailable("komatsu");
    expect(byName.map((item) => item.id)).toEqual(["EXC-001"]);
    const byId = await equipmentService.searchAvailable("gen-001");
    expect(byId).toHaveLength(1);
    expect(await equipmentService.searchAvailable("zzzz-no-match")).toEqual([]);
  });
});

describe("authorization and database constraints", () => {
  it("rejects a bad login and an unsigned session", async () => {
    await seed();
    await expect(authService.login("owner@example.com", "wrong-password")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
    const user = await authService.login("clerk@example.com", "Clerk#3151");
    expect(user.role).toBe("CLERK");
    await expect(actorFromSessionToken(undefined)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
    await expect(actorFromSessionToken("not-a-token")).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("enforces one active rental, nonnegative charges, and known equipment statuses in SQLite", async () => {
    const { owner } = await seed();
    await expect(
      prisma.rental.create({
        data: {
          id: "RNT-2",
          customerId: "CUS-1",
          equipmentId: "GEN-002",
          startAt: addHours(new Date(), -1),
          dueAt: addHours(new Date(), 5),
          agreedCharge: 1000,
          status: "ACTIVE",
          createdById: owner.id,
        },
      }),
    ).rejects.toThrow();
    expect(await prisma.rental.count({ where: { equipmentId: "GEN-002", status: "ACTIVE" } })).toBe(1);

    await expect(
      prisma.rental.create({
        data: {
          id: "RNT-3",
          customerId: "CUS-1",
          equipmentId: "GEN-001",
          startAt: addHours(new Date(), 5),
          dueAt: addHours(new Date(), 1),
          agreedCharge: 1000,
          status: "ACTIVE",
          createdById: owner.id,
        },
      }),
    ).rejects.toThrow();

    await expect(
      prisma.equipment.create({
        data: { id: "BAD-1", name: "Bad", type: "GENERATOR", status: "BROKEN", dailyRate: 0 },
      }),
    ).rejects.toThrow();
  });
});
