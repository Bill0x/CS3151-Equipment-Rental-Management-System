import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

const logInclude = {
  equipment: true,
  startedBy: { select: { id: true, name: true } },
  completedBy: { select: { id: true, name: true } },
} satisfies Prisma.MaintenanceLogInclude;

export class MaintenanceRepository {
  list(db: Db = prisma) {
    return db.maintenanceLog.findMany({
      include: logInclude,
      orderBy: { startedAt: "desc" },
    });
  }

  create(data: Prisma.MaintenanceLogCreateInput, db: Db = prisma) {
    return db.maintenanceLog.create({ data });
  }

  completeOpen(equipmentId: string, completedAt: Date, completedById: string, db: Db = prisma) {
    return db.maintenanceLog.updateMany({
      where: { equipmentId, completedAt: null },
      data: { completedAt, completedById },
    });
  }
}

export const maintenanceRepository = new MaintenanceRepository();
