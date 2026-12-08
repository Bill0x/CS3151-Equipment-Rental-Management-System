import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";
import type { ReturnCondition } from "@/domain/constants";

const rentalInclude = {
  customer: true,
  equipment: true,
  payments: { orderBy: { paidAt: "asc" as const } },
  createdBy: { select: { id: true, name: true, role: true } },
  returnedBy: { select: { id: true, name: true, role: true } },
} satisfies Prisma.RentalInclude;

export type RentalWithRelations = Prisma.RentalGetPayload<{ include: typeof rentalInclude }>;

export type RentalScope = "all" | "active" | "returned" | "overdue";

export class RentalRepository {
  findById(id: string, db: Db = prisma) {
    return db.rental.findUnique({ where: { id }, include: rentalInclude });
  }

  findActiveByEquipmentId(equipmentId: string, db: Db = prisma) {
    return db.rental.findFirst({
      where: { equipmentId, status: "ACTIVE" },
      include: rentalInclude,
    });
  }

  async search(params: { query?: string; scope: RentalScope; now: Date }, db: Db = prisma) {
    const where: Prisma.RentalWhereInput = {};
    if (params.scope === "active" || params.scope === "overdue") where.status = "ACTIVE";
    if (params.scope === "returned") where.status = "RETURNED";
    if (params.scope === "overdue") where.dueAt = { lt: params.now };
    const items = await db.rental.findMany({
      where,
      include: rentalInclude,
      orderBy: { createdAt: "desc" },
    });
    const needle = params.query?.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((rental) =>
      [
        rental.id,
        rental.equipmentId,
        rental.equipment.name,
        rental.equipment.type,
        rental.customer.name,
        rental.customer.phone,
        rental.customerId,
      ].some((value) => value.toLowerCase().includes(needle)),
    );
  }

  listOverdue(now: Date, db: Db = prisma) {
    return this.search({ scope: "overdue", now }, db);
  }

  create(data: Prisma.RentalCreateInput, db: Db = prisma) {
    return db.rental.create({ data, include: rentalInclude });
  }

  async markReturned(
    id: string,
    data: { returnedAt: Date; returnCondition: ReturnCondition; returnedById: string },
    db: Db = prisma,
  ) {
    const result = await db.rental.updateMany({
      where: { id, status: "ACTIVE" },
      data: {
        status: "RETURNED",
        returnedAt: data.returnedAt,
        returnCondition: data.returnCondition,
        returnedById: data.returnedById,
      },
    });
    return result.count === 1;
  }
}

export const rentalRepository = new RentalRepository();
