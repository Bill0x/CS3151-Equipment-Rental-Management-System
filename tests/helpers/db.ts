import bcrypt from "bcryptjs";
import { prisma } from "@/data/prisma";
import { addHours } from "@/lib/datetime";
import type { Actor } from "@/services/authorization.service";

/** Empties every table so each test starts from a known state. */
export async function wipe() {
  await prisma.payment.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.rentalRequest.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.counter.deleteMany();
}

/** Two staff users, one customer, four equipment items and one overdue active rental. */
export async function seedBasics() {
  const owner = await prisma.user.create({
    data: { email: "owner@example.com", name: "Test Owner", role: "OWNER", passwordHash: await bcrypt.hash("Owner#3151", 4) },
  });
  const clerk = await prisma.user.create({
    data: { email: "clerk@example.com", name: "Test Clerk", role: "CLERK", passwordHash: await bcrypt.hash("Clerk#3151", 4) },
  });
  await prisma.customer.create({ data: { id: "CUS-1", name: "Test Customer", phone: "0500001001" } });
  await prisma.equipment.createMany({
    data: [
      { id: "GEN-001", name: "Generator A", type: "GENERATOR", status: "AVAILABLE", dailyRate: 45000 },
      { id: "GEN-002", name: "Generator B", type: "GENERATOR", status: "RENTED", dailyRate: 38000 },
      { id: "GEN-003", name: "Generator C", type: "GENERATOR", status: "MAINTENANCE", dailyRate: 22000 },
      { id: "EXC-001", name: "Excavator A", type: "EXCAVATOR", status: "AVAILABLE", dailyRate: 95000 },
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
  await prisma.maintenanceLog.create({ data: { equipmentId: "GEN-003", source: "INITIAL", reason: "Entered under maintenance" } });
  const ownerActor: Actor = { id: owner.id, email: owner.email, name: owner.name, role: "OWNER" };
  const clerkActor: Actor = { id: clerk.id, email: clerk.email, name: clerk.name, role: "CLERK" };
  return { owner, clerk, ownerActor, clerkActor };
}
