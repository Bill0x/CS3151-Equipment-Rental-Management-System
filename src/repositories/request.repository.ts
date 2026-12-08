import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

export class RequestRepository {
  findById(id: string, db: Db = prisma) {
    return db.rentalRequest.findUnique({ where: { id }, include: { equipment: true } });
  }

  list(db: Db = prisma) {
    return db.rentalRequest.findMany({
      include: { equipment: true },
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: Prisma.RentalRequestCreateInput, db: Db = prisma) {
    return db.rentalRequest.create({ data, include: { equipment: true } });
  }

  updateStatus(id: string, status: string, db: Db = prisma) {
    return db.rentalRequest.update({ where: { id }, data: { status }, include: { equipment: true } });
  }
}

export const requestRepository = new RequestRepository();
