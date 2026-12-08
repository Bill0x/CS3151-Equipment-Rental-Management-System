import { TEXT_MAX } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { withTransaction } from "@/data/transaction";
import { equipmentRepository } from "@/repositories/equipment.repository";
import { maintenanceRepository } from "@/repositories/maintenance.repository";
import { rentalRepository } from "@/repositories/rental.repository";
import type { Actor } from "@/services/authorization.service";

function assertOwner(actor: Actor) {
  if (actor.role !== "OWNER") throw new AppError("FORBIDDEN");
}

export class MaintenanceService {
  async list() {
    const [logs, equipment] = await Promise.all([
      maintenanceRepository.list(),
      equipmentRepository.search({}),
    ]);
    return { logs, equipment };
  }

  async start(actor: Actor, equipmentId: string, reason?: string) {
    assertOwner(actor);
    const id = equipmentId?.trim().toUpperCase() ?? "";
    if (!id) throw new AppError("EQUIPMENT_NOT_FOUND");
    const note = reason?.trim() || null;
    if (note && note.length > TEXT_MAX) throw new AppError("VALIDATION", "reason");

    return withTransaction(async (tx) => {
      const equipment = await equipmentRepository.findById(id, tx);
      if (!equipment) throw new AppError("EQUIPMENT_NOT_FOUND");
      const active = await rentalRepository.findActiveByEquipmentId(id, tx);
      if (equipment.status === "RENTED" || active) throw new AppError("ACTIVE_RENTAL_BLOCKS_STATUS");
      if (equipment.status !== "AVAILABLE") throw new AppError("NOT_AVAILABLE_FOR_MAINTENANCE");
      const changed = await equipmentRepository.updateStatus(id, "AVAILABLE", "MAINTENANCE", tx);
      if (!changed) throw new AppError("CONFLICT");
      await maintenanceRepository.create(
        {
          equipment: { connect: { id } },
          source: "MANUAL",
          reason: note,
          startedBy: { connect: { id: actor.id } },
        },
        tx,
      );
      const updated = await equipmentRepository.findById(id, tx);
      if (!updated) throw new AppError("EQUIPMENT_NOT_FOUND");
      return updated;
    });
  }

  async complete(actor: Actor, equipmentId: string) {
    assertOwner(actor);
    const id = equipmentId?.trim().toUpperCase() ?? "";
    if (!id) throw new AppError("EQUIPMENT_NOT_FOUND");

    return withTransaction(async (tx) => {
      const equipment = await equipmentRepository.findById(id, tx);
      if (!equipment) throw new AppError("EQUIPMENT_NOT_FOUND");
      const active = await rentalRepository.findActiveByEquipmentId(id, tx);
      if (equipment.status === "RENTED" || active) throw new AppError("ACTIVE_RENTAL_BLOCKS_STATUS");
      if (equipment.status !== "MAINTENANCE") throw new AppError("NOT_UNDER_MAINTENANCE");
      const changed = await equipmentRepository.updateStatus(id, "MAINTENANCE", "AVAILABLE", tx);
      if (!changed) throw new AppError("CONFLICT");
      await maintenanceRepository.completeOpen(id, new Date(), actor.id, tx);
      const updated = await equipmentRepository.findById(id, tx);
      if (!updated) throw new AppError("EQUIPMENT_NOT_FOUND");
      return updated;
    });
  }
}

export const maintenanceService = new MaintenanceService();
