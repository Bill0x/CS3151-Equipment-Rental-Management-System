import { Prisma } from "@prisma/client";
import type { ReturnCondition } from "@/domain/constants";
import { isReturnCondition, TEXT_MAX } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { withTransaction } from "@/data/transaction";
import { formatSequence } from "@/lib/ids";
import { parseRiyadhInput } from "@/lib/datetime";
import { parseSarToHalalas, remainingBalance } from "@/lib/money";
import { counterRepository } from "@/repositories/counter.repository";
import { customerRepository } from "@/repositories/customer.repository";
import { equipmentRepository } from "@/repositories/equipment.repository";
import { maintenanceRepository } from "@/repositories/maintenance.repository";
import { rentalRepository, type RentalScope } from "@/repositories/rental.repository";
import type { Actor } from "@/services/authorization.service";

export type CreateRentalInput = {
  customerId: string;
  equipmentId: string;
  startAt: string;
  dueAt: string;
  agreedChargeSar: string;
  notes?: string;
};

export type ReturnRentalInput = {
  rentalId: string;
  returnedAt: string;
  condition: string;
};

const RETURN_FUTURE_TOLERANCE_MS = 5 * 60 * 1000;

function mapRental(rental: NonNullable<Awaited<ReturnType<typeof rentalRepository.findById>>>, now: Date) {
  const paid = rental.payments.reduce((sum, payment) => sum + payment.amount, 0);
  return {
    ...rental,
    paid,
    outstanding: remainingBalance(rental.agreedCharge, paid),
    overdue: rental.status === "ACTIVE" && rental.dueAt.getTime() < now.getTime(),
  };
}

export class RentalService {
  async search(query: string | undefined, scope: RentalScope, now = new Date()) {
    const rentals = await rentalRepository.search({ query, scope, now });
    return rentals.map((rental) => mapRental(rental, now));
  }

  async listOverdue(now = new Date()) {
    return this.search(undefined, "overdue", now);
  }

  async getDetails(id: string, now = new Date()) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw new AppError("RENTAL_NOT_FOUND");
    return mapRental(rental, now);
  }

  async create(actor: Actor, input: CreateRentalInput) {
    const customerId = input.customerId?.trim().toUpperCase() ?? "";
    const equipmentId = input.equipmentId?.trim().toUpperCase() ?? "";
    if (!customerId) throw new AppError("CUSTOMER_REQUIRED", "customerId");
    if (!equipmentId) throw new AppError("EQUIPMENT_REQUIRED", "equipmentId");
    const startAt = parseRiyadhInput(input.startAt ?? "");
    const dueAt = parseRiyadhInput(input.dueAt ?? "");
    if (!startAt) throw new AppError("INVALID_DATES", "startAt");
    if (!dueAt || dueAt.getTime() <= startAt.getTime()) throw new AppError("INVALID_DATES", "dueAt");
    const agreedCharge = parseSarToHalalas(input.agreedChargeSar ?? "");
    if (agreedCharge === null) throw new AppError("INVALID_CHARGE", "agreedChargeSar");
    const notes = input.notes?.trim() || null;
    if (notes && notes.length > TEXT_MAX) throw new AppError("VALIDATION", "notes");

    try {
      return await withTransaction(async (tx) => {
        const customer = await customerRepository.findById(customerId, tx);
        if (!customer) throw new AppError("CUSTOMER_NOT_FOUND", "customerId");
        const equipment = await equipmentRepository.findById(equipmentId, tx);
        if (!equipment) throw new AppError("EQUIPMENT_NOT_FOUND", "equipmentId");
        if (equipment.status !== "AVAILABLE") throw new AppError("EQUIPMENT_UNAVAILABLE", "equipmentId");
        const active = await rentalRepository.findActiveByEquipmentId(equipmentId, tx);
        if (active) throw new AppError("EQUIPMENT_UNAVAILABLE", "equipmentId");

        const sequence = await counterRepository.nextValue("RNT", tx);
        const id = formatSequence("RNT", sequence);
        const rental = await rentalRepository.create(
          {
            id,
            startAt,
            dueAt,
            agreedCharge,
            notes,
            status: "ACTIVE",
            customer: { connect: { id: customerId } },
            equipment: { connect: { id: equipmentId } },
            createdBy: { connect: { id: actor.id } },
          },
          tx,
        );
        const changed = await equipmentRepository.updateStatus(equipmentId, "AVAILABLE", "RENTED", tx);
        if (!changed) throw new AppError("EQUIPMENT_UNAVAILABLE", "equipmentId");
        return rental;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new AppError("EQUIPMENT_UNAVAILABLE", "equipmentId");
      }
      throw error;
    }
  }

  async returnEquipment(actor: Actor, input: ReturnRentalInput, now = new Date()) {
    const rentalId = input.rentalId?.trim() ?? "";
    if (!rentalId) throw new AppError("RENTAL_NOT_FOUND");
    const returnedAt = parseRiyadhInput(input.returnedAt ?? "");
    if (!returnedAt) throw new AppError("INVALID_RETURN_DATE", "returnedAt");
    if (returnedAt.getTime() > now.getTime() + RETURN_FUTURE_TOLERANCE_MS) {
      throw new AppError("INVALID_RETURN_DATE", "returnedAt");
    }
    const condition = input.condition?.trim().toUpperCase() ?? "";
    if (!isReturnCondition(condition)) throw new AppError("INVALID_CONDITION", "condition");

    return withTransaction(async (tx) => {
      const rental = await rentalRepository.findById(rentalId, tx);
      if (!rental) throw new AppError("RENTAL_NOT_FOUND");
      if (rental.status !== "ACTIVE" || rental.returnedAt) throw new AppError("DUPLICATE_RETURN");
      if (returnedAt.getTime() <= rental.startAt.getTime()) {
        throw new AppError("INVALID_RETURN_DATE", "returnedAt");
      }
      const closed = await rentalRepository.markReturned(
        rentalId,
        { returnedAt, returnCondition: condition as ReturnCondition, returnedById: actor.id },
        tx,
      );
      if (!closed) throw new AppError("DUPLICATE_RETURN");
      const nextStatus = condition === "GOOD" ? "AVAILABLE" : "MAINTENANCE";
      const changed = await equipmentRepository.updateStatus(rental.equipmentId, "RENTED", nextStatus, tx);
      if (!changed) throw new AppError("CONFLICT");
      if (condition === "NEEDS_MAINTENANCE") {
        await maintenanceRepository.create(
          {
            equipment: { connect: { id: rental.equipmentId } },
            source: "RETURN",
            rentalId: rental.id,
            reason: `Returned from ${rental.id}`,
            startedBy: { connect: { id: actor.id } },
          },
          tx,
        );
      }
      const updated = await rentalRepository.findById(rentalId, tx);
      if (!updated) throw new AppError("RENTAL_NOT_FOUND");
      return updated;
    });
  }
}

export const rentalService = new RentalService();
