import { Prisma } from "@prisma/client";
import { isEquipmentType, isInitialStatus, NAME_MAX, TEXT_MAX } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { withTransaction } from "@/data/transaction";
import { isValidBusinessId, normalizeBusinessId } from "@/lib/ids";
import { parseSarToHalalas } from "@/lib/money";
import { equipmentRepository, type EquipmentSearch } from "@/repositories/equipment.repository";
import { maintenanceRepository } from "@/repositories/maintenance.repository";
import type { Actor } from "@/services/authorization.service";

export type EquipmentInput = {
  id?: string;
  name: string;
  nameAr?: string;
  type: string;
  status?: string;
  dailyRateSar?: string;
  description?: string;
};

function parseDetails(input: EquipmentInput) {
  const name = input.name?.trim().replace(/\s+/g, " ") ?? "";
  if (!name || name.length > NAME_MAX) throw new AppError("EQUIPMENT_NAME_REQUIRED", "name");
  const type = input.type?.trim().toUpperCase() ?? "";
  if (!isEquipmentType(type)) throw new AppError("EQUIPMENT_TYPE_INVALID", "type");
  const nameAr = input.nameAr?.trim() || null;
  if (nameAr && nameAr.length > NAME_MAX) throw new AppError("VALIDATION", "nameAr");
  const description = input.description?.trim() || null;
  if (description && description.length > TEXT_MAX) throw new AppError("VALIDATION", "description");
  const dailyRate = parseSarToHalalas(input.dailyRateSar?.trim() ? input.dailyRateSar : "0");
  if (dailyRate === null) throw new AppError("INVALID_CHARGE", "dailyRateSar");
  return { name, nameAr, type, description, dailyRate };
}

export class EquipmentService {
  search(filters: EquipmentSearch) {
    return equipmentRepository.search(filters);
  }

  searchAvailable(query?: string) {
    return equipmentRepository.searchAvailable(query);
  }

  async get(id: string) {
    const equipment = await equipmentRepository.findById(id);
    if (!equipment) throw new AppError("EQUIPMENT_NOT_FOUND");
    return equipment;
  }

  async create(actor: Actor, input: EquipmentInput) {
    const id = normalizeBusinessId(input.id ?? "");
    if (!isValidBusinessId(id)) throw new AppError("EQUIPMENT_ID_INVALID", "id");
    const status = (input.status ?? "AVAILABLE").toUpperCase();
    if (!isInitialStatus(status)) throw new AppError("EQUIPMENT_STATUS_INVALID", "status");
    const details = parseDetails(input);
    try {
      return await withTransaction(async (tx) => {
        const created = await equipmentRepository.create({ id, status, ...details }, tx);
        if (status === "MAINTENANCE") {
          await maintenanceRepository.create(
            {
              equipment: { connect: { id } },
              source: "INITIAL",
              reason: "Entered inventory under maintenance",
              startedBy: { connect: { id: actor.id } },
            },
            tx,
          );
        }
        return created;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new AppError("EQUIPMENT_ID_TAKEN", "id");
      }
      throw error;
    }
  }

  /**
   * Updates descriptive fields only. The business ID and rental history stay in place.
   * Status is intentionally not accepted here.
   */
  async update(id: string, input: EquipmentInput) {
    const existing = await equipmentRepository.findById(id);
    if (!existing) throw new AppError("EQUIPMENT_NOT_FOUND");
    const details = parseDetails(input);
    return equipmentRepository.updateDetails(id, details);
  }
}

export const equipmentService = new EquipmentService();
