import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/data/prisma";
import { actorFromSessionToken } from "@/services/authorization.service";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";
import { equipmentService } from "@/services/equipment.service";
import { requestService } from "@/services/request.service";
import { signSessionToken } from "@/lib/auth/token";
import { wipe, seedBasics } from "../helpers/db";

beforeEach(wipe);
afterAll(() => prisma.$disconnect());

describe("customer validation (related SRS test T-12)", () => {
  const valid = { id: "cus-77", name: "  Sara   Al-Harbi ", phone: "+966 50 000 2002" };

  it("normalises id, name and phone and stores optional fields as null", async () => {
    const customer = await customerService.create(valid);
    expect(customer).toMatchObject({ id: "CUS-77", name: "Sara Al-Harbi", phone: "+966500002002", email: null, company: null });
  });

  it("rejects a duplicate id, a bad id, a bad phone, a blank name and a bad email", async () => {
    await customerService.create(valid);
    await expect(customerService.create(valid)).rejects.toMatchObject({ code: "CUSTOMER_ID_TAKEN" });
    await expect(customerService.create({ ...valid, id: "bad id" })).rejects.toMatchObject({ code: "CUSTOMER_ID_INVALID" });
    await expect(customerService.create({ ...valid, id: "CUS-2", phone: "123" })).rejects.toMatchObject({ code: "CUSTOMER_PHONE_REQUIRED" });
    await expect(customerService.create({ ...valid, id: "CUS-2", name: "   " })).rejects.toMatchObject({ code: "CUSTOMER_NAME_REQUIRED" });
    await expect(customerService.create({ ...valid, id: "CUS-2", email: "not-an-email" })).rejects.toMatchObject({ code: "VALIDATION", field: "email" });
    expect(await prisma.customer.count()).toBe(1);
  });

  it("update keeps the id and rejects an unknown customer", async () => {
    await customerService.create(valid);
    const updated = await customerService.update("CUS-77", { name: "Sara H.", phone: "0500002003", city: "Jeddah" });
    expect(updated).toMatchObject({ id: "CUS-77", name: "Sara H.", city: "Jeddah" });
    await expect(customerService.update("CUS-404", valid)).rejects.toMatchObject({ code: "CUSTOMER_NOT_FOUND" });
    await expect(customerService.get("CUS-404")).rejects.toMatchObject({ code: "CUSTOMER_NOT_FOUND" });
  });

  it("searches customers by name or phone", async () => {
    await customerService.create(valid);
    await customerService.create({ id: "CUS-78", name: "Omar Zahrani", phone: "0500009999" });
    expect((await customerService.search("sara")).map((c) => c.id)).toEqual(["CUS-77"]);
    expect((await customerService.search("009999")).map((c) => c.id)).toEqual(["CUS-78"]);
  });
});

describe("equipment creation rules", () => {
  it("creates available equipment and, when created under maintenance, opens an INITIAL log", async () => {
    const { ownerActor } = await seedBasics();
    await equipmentService.create(ownerActor, { id: "pmp-1", name: "Water  Pump", type: "water_pump", dailyRateSar: "120.50" });
    const pump = await prisma.equipment.findUniqueOrThrow({ where: { id: "PMP-1" } });
    expect(pump).toMatchObject({ name: "Water Pump", type: "WATER_PUMP", status: "AVAILABLE", dailyRate: 12050 });

    await equipmentService.create(ownerActor, { id: "CRN-9", name: "Crane", type: "CRANE", status: "maintenance" });
    const logs = await prisma.maintenanceLog.findMany({ where: { equipmentId: "CRN-9" } });
    expect(logs).toHaveLength(1);
    expect(logs[0].source).toBe("INITIAL");
  });

  it("rejects Rented as an initial status, unknown types, bad ids, duplicates and bad rates", async () => {
    const { ownerActor } = await seedBasics();
    const base = { id: "NEW-1", name: "Thing", type: "LIFT" };
    await expect(equipmentService.create(ownerActor, { ...base, status: "RENTED" })).rejects.toMatchObject({ code: "EQUIPMENT_STATUS_INVALID" });
    await expect(equipmentService.create(ownerActor, { ...base, type: "SUBMARINE" })).rejects.toMatchObject({ code: "EQUIPMENT_TYPE_INVALID" });
    await expect(equipmentService.create(ownerActor, { ...base, id: "no spaces" })).rejects.toMatchObject({ code: "EQUIPMENT_ID_INVALID" });
    await expect(equipmentService.create(ownerActor, { ...base, name: " " })).rejects.toMatchObject({ code: "EQUIPMENT_NAME_REQUIRED" });
    await expect(equipmentService.create(ownerActor, { ...base, dailyRateSar: "-1" })).rejects.toMatchObject({ code: "INVALID_CHARGE" });
    await expect(equipmentService.create(ownerActor, { ...base, id: "gen-001" })).rejects.toMatchObject({ code: "EQUIPMENT_ID_TAKEN" });
    expect(await prisma.equipment.count({ where: { id: "NEW-1" } })).toBe(0);
  });

  it("update changes descriptive fields only and never the status", async () => {
    await seedBasics();
    const updated = await equipmentService.update("GEN-002", { name: "Renamed", type: "GENERATOR", dailyRateSar: "10", status: "AVAILABLE" });
    expect(updated).toMatchObject({ id: "GEN-002", name: "Renamed", dailyRate: 1000, status: "RENTED" });
    await expect(equipmentService.update("NOPE", { name: "x", type: "LIFT" })).rejects.toMatchObject({ code: "EQUIPMENT_NOT_FOUND" });
  });
});

describe("public rental requests", () => {
  const request = {
    equipmentId: "gen-001",
    customerName: " Khaled  Mutairi ",
    customerPhone: "0500003003",
    desiredStart: "2026-12-20T09:00",
    desiredEnd: "2026-12-22T09:00",
    message: "  Need it for a site  ",
  };

  it("stores a NEW request with a REQ id, normalised fields and Riyadh times", async () => {
    await seedBasics();
    const saved = await requestService.submit(request);
    expect(saved).toMatchObject({
      id: "REQ-00001",
      equipmentId: "GEN-001",
      customerName: "Khaled Mutairi",
      status: "NEW",
      message: "Need it for a site",
    });
    expect(saved.desiredStart.toISOString()).toBe("2026-12-20T06:00:00.000Z");
  });

  it("rejects missing or unknown equipment, bad contact details and reversed dates", async () => {
    await seedBasics();
    await expect(requestService.submit({ ...request, equipmentId: "" })).rejects.toMatchObject({ code: "EQUIPMENT_REQUIRED" });
    await expect(requestService.submit({ ...request, equipmentId: "NOPE-1" })).rejects.toMatchObject({ code: "EQUIPMENT_NOT_FOUND" });
    await expect(requestService.submit({ ...request, customerName: "" })).rejects.toMatchObject({ code: "CUSTOMER_NAME_REQUIRED" });
    await expect(requestService.submit({ ...request, customerPhone: "12" })).rejects.toMatchObject({ code: "CUSTOMER_PHONE_REQUIRED" });
    await expect(requestService.submit({ ...request, desiredEnd: request.desiredStart })).rejects.toMatchObject({ code: "INVALID_DATES" });
    await expect(requestService.submit({ ...request, desiredStart: "garbage" })).rejects.toMatchObject({ code: "INVALID_DATES" });
    await expect(requestService.submit({ ...request, message: "x".repeat(501) })).rejects.toMatchObject({ code: "REQUEST_INVALID" });
    expect(await prisma.rentalRequest.count()).toBe(0);
  });

  it("moves a request NEW → CONTACTED → CLOSED and rejects unknown statuses", async () => {
    await seedBasics();
    const saved = await requestService.submit(request);
    expect((await requestService.setStatus(saved.id, "contacted")).status).toBe("CONTACTED");
    expect((await requestService.setStatus(saved.id, "CLOSED")).status).toBe("CLOSED");
    await expect(requestService.setStatus(saved.id, "ARCHIVED")).rejects.toMatchObject({ code: "REQUEST_INVALID" });
    await expect(requestService.setStatus("REQ-404", "NEW")).rejects.toMatchObject({ code: "REQUEST_NOT_FOUND" });
  });
});

describe("authentication and session actors (related SRS test T-15)", () => {
  it("signs in with an upper-case, padded email and returns the stored role", async () => {
    await seedBasics();
    const user = await authService.login("  OWNER@Example.com ", "Owner#3151");
    expect(user).toMatchObject({ email: "owner@example.com", role: "OWNER" });
    await expect(authService.login("nobody@example.com", "Owner#3151")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("builds the actor from the database role, not the role claimed inside the token", async () => {
    const { clerk } = await seedBasics();
    const forged = await signSessionToken({ sub: clerk.id, email: clerk.email, name: clerk.name, role: "OWNER" });
    const actor = await actorFromSessionToken(forged);
    expect(actor.role).toBe("CLERK");
  });

  it("rejects a valid token whose user no longer exists", async () => {
    const token = await signSessionToken({ sub: "ghost", email: "g@example.com", name: "Ghost", role: "OWNER" });
    await expect(actorFromSessionToken(token)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
