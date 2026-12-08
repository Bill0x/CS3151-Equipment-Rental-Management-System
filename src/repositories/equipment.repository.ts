import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";
import type { EquipmentStatus } from "@/domain/constants";

export type EquipmentSearch = {
  query?: string;
  status?: string;
  type?: string;
};

function matches(values: string[], needle: string) {
  return values.some((value) => value.toLowerCase().includes(needle));
}

export class EquipmentRepository {
  findById(id: string, db: Db = prisma) {
    return db.equipment.findUnique({ where: { id } });
  }

  async search(filters: EquipmentSearch, db: Db = prisma) {
    const where: Prisma.EquipmentWhereInput = {};
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    const items = await db.equipment.findMany({ where, orderBy: { id: "asc" } });
    const needle = filters.query?.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      matches([item.id, item.name, item.nameAr ?? "", item.type, item.description ?? ""], needle),
    );
  }

  searchAvailable(query?: string, db: Db = prisma) {
    return this.search({ query, status: "AVAILABLE" }, db);
  }

  create(data: Prisma.EquipmentCreateInput, db: Db = prisma) {
    return db.equipment.create({ data });
  }

  updateDetails(id: string, data: Prisma.EquipmentUpdateInput, db: Db = prisma) {
    return db.equipment.update({ where: { id }, data });
  }

  /**
   * Changes status only when the current status is still `from`.
   * Returns false when another transaction already changed the row.
   */
  async updateStatus(id: string, from: EquipmentStatus, to: EquipmentStatus, db: Db = prisma) {
    const result = await db.equipment.updateMany({
      where: { id, status: from },
      data: { status: to },
    });
    return result.count === 1;
  }
}

export const equipmentRepository = new EquipmentRepository();
